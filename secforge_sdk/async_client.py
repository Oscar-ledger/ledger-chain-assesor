"""
Asynchronous SecForge integration client.

Uses aiohttp for async HTTP calls and boto3/aiobotocore for SigV4 signing.
Best for FastAPI, aiohttp, Starlette, and other async frameworks.

Requires optional dependencies: pip install secforge-sdk[async]
"""

import os
import json
import logging
from typing import Any, Dict, Optional

import aiohttp
from botocore.auth import SigV4Auth
from botocore.awsrequest import AWSRequest

logger = logging.getLogger(__name__)


class SecForgeIntegrationError(Exception):
    """Base exception for SecForge integration errors."""
    pass


class SecForgePermissionError(SecForgeIntegrationError):
    """Raised when project doesn't have access to integration."""
    pass


class SecForgeBlockedError(SecForgeIntegrationError):
    """Raised when request is blocked due to sensitive data."""
    pass


class AsyncSecForgeIntegrations:
    """
    Asynchronous SDK for calling SecForge integration proxy.
    
    Uses IAM role credentials automatically when running on AWS.
    Designed for use with async frameworks like FastAPI.
    
    Args:
        api_url: SecForge API Gateway URL. Defaults to SECFORGE_API_URL env var.
        region: AWS region for signing. Defaults to eu-central-1.
        timeout: Request timeout in seconds. Defaults to 30.
        
    Example:
        >>> from secforge_sdk import AsyncSecForgeIntegrations
        >>> 
        >>> async with AsyncSecForgeIntegrations() as client:
        ...     channels = await client.slack("list_channels", {"limit": 100})
        ...     print(channels)
        
    FastAPI example:
        >>> from fastapi import FastAPI
        >>> from secforge_sdk import AsyncSecForgeIntegrations
        >>> 
        >>> app = FastAPI()
        >>> integrations = AsyncSecForgeIntegrations()
        >>> 
        >>> @app.get("/channels")
        >>> async def list_channels():
        ...     return await integrations.slack("list_channels")
        >>> 
        >>> @app.on_event("shutdown")
        >>> async def shutdown():
        ...     await integrations.close()
    """
    
    def __init__(
        self,
        api_url: Optional[str] = None,
        region: str = "eu-central-1",
        timeout: int = 30,
    ):
        self.api_url = api_url or os.environ.get(
            "SECFORGE_API_URL",
            "https://gkem4kwc92.execute-api.eu-central-1.amazonaws.com/v1"
        )
        self.region = region
        self.timeout = aiohttp.ClientTimeout(total=timeout)
        self.service = "execute-api"
        
        self._session: Optional[aiohttp.ClientSession] = None
        self._credentials = None
    
    async def _get_session(self) -> aiohttp.ClientSession:
        """Get or create aiohttp session."""
        if self._session is None or self._session.closed:
            self._session = aiohttp.ClientSession(timeout=self.timeout)
        return self._session
    
    def _get_credentials(self):
        """Get AWS credentials synchronously (credentials are cached)."""
        if self._credentials is None:
            import boto3
            session = boto3.Session()
            self._credentials = session.get_credentials().get_frozen_credentials()
        return self._credentials
    
    def _sign_request(self, method: str, url: str, body: bytes) -> Dict[str, str]:
        """
        Sign a request with SigV4.
        
        Args:
            method: HTTP method
            url: Full request URL
            body: Request body as bytes
            
        Returns:
            Dictionary of headers including Authorization
        """
        credentials = self._get_credentials()
        request = AWSRequest(method=method, url=url, data=body)
        SigV4Auth(credentials, self.service, self.region).add_auth(request)
        return dict(request.headers)
    
    async def call(
        self,
        integration: str,
        action: str,
        payload: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Call an integration action asynchronously.
        
        Args:
            integration: Integration slug (slack, jira, confluence, etc.)
            action: Action name (list_channels, search, etc.)
            payload: Action-specific parameters (optional)
            
        Returns:
            Response data from the integration
            
        Raises:
            SecForgePermissionError: If project doesn't have access
            SecForgeBlockedError: If request blocked (sensitive data)
            SecForgeIntegrationError: If API call fails
        """
        url = f"{self.api_url}/api/proxy/{integration}/{action}"
        body = json.dumps({"payload": payload or {}}).encode("utf-8")
        
        # Sign the request
        headers = self._sign_request("POST", url, body)
        headers["Content-Type"] = "application/json"
        
        # Get session
        session = await self._get_session()
        
        # Make the request
        try:
            async with session.post(url, data=body, headers=headers) as response:
                status = response.status
                text = await response.text()
                
                # Handle errors
                if status == 401:
                    raise SecForgePermissionError(
                        "IAM authentication failed. Ensure you're running with a valid IAM role."
                    )
                elif status == 403:
                    detail = self._parse_error_detail(text)
                    raise SecForgePermissionError(detail or "Access denied")
                elif status == 400:
                    detail = self._parse_error_detail(text)
                    raise SecForgeBlockedError(detail or "Request blocked")
                elif status >= 500:
                    raise SecForgeIntegrationError(f"Server error: {text}")
                
                # Parse response
                try:
                    result = json.loads(text)
                except json.JSONDecodeError:
                    raise SecForgeIntegrationError(f"Invalid JSON response: {text[:200]}")
                
                if not result.get("success"):
                    raise SecForgeIntegrationError(result.get("error", "Unknown error"))
                
                return result.get("data", {})
                
        except aiohttp.ClientError as e:
            raise SecForgeIntegrationError(f"Request failed: {e}")
    
    def _parse_error_detail(self, text: str) -> Optional[str]:
        """Extract error detail from response text."""
        try:
            return json.loads(text).get("detail")
        except (json.JSONDecodeError, KeyError):
            return None
    
    async def close(self) -> None:
        """
        Close the aiohttp session.
        
        Call this when shutting down your application.
        """
        if self._session and not self._session.closed:
            await self._session.close()
    
    async def __aenter__(self) -> "AsyncSecForgeIntegrations":
        """Async context manager entry."""
        return self
    
    async def __aexit__(self, *args) -> None:
        """Async context manager exit - closes session."""
        await self.close()
    
    # Convenience methods for common integrations
    
    async def slack(self, action: str, payload: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Call Slack integration asynchronously.
        
        Example:
            >>> channels = await client.slack("list_channels", {"limit": 50})
        """
        return await self.call("slack", action, payload)
    
    async def jira(self, action: str, payload: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Call Jira integration asynchronously.
        
        Example:
            >>> issues = await client.jira("search", {"jql": "project = SEC"})
        """
        return await self.call("jira", action, payload)
    
    async def confluence(self, action: str, payload: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Call Confluence integration asynchronously."""
        return await self.call("confluence", action, payload)
    
    async def github(self, action: str, payload: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Call GitHub integration asynchronously."""
        return await self.call("github", action, payload)
    
    async def okta(self, action: str, payload: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Call Okta integration asynchronously."""
        return await self.call("okta", action, payload)
    
    async def datadog(self, action: str, payload: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Call Datadog integration asynchronously."""
        return await self.call("datadog", action, payload)
    
    async def grafana(self, action: str, payload: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Call Grafana integration asynchronously."""
        return await self.call("grafana", action, payload)
