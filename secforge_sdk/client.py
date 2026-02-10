"""
SecForge SDK - Integration Client

Authenticated access to third-party integrations (Slack, Jira, Wiz, etc.)
via SecForge's IAM-secured proxy.

Usage:
    from secforge_sdk import SecForgeIntegrations
    
    client = SecForgeIntegrations()
    channels = client.slack("GET", "/conversations.list", params={"limit": 100})
    issues = client.wiz("POST", "/graphql", json={"query": "{ cloudResources(first: 10) { nodes { id name } } }"})
"""

import os
import json
import logging
from datetime import datetime, timedelta
from typing import Any, Dict, Optional, Tuple

import boto3
import requests
from botocore.auth import SigV4Auth
from botocore.awsrequest import AWSRequest
from botocore.credentials import Credentials
from botocore.exceptions import ClientError

logger = logging.getLogger(__name__)

# Refresh credentials 5 minutes before expiry
CREDENTIAL_REFRESH_BUFFER_SECONDS = 300

# Default assumed role duration (1 hour)
DEFAULT_ROLE_DURATION_SECONDS = 3600


# =============================================================================
# Exceptions
# =============================================================================

class SecForgeIntegrationError(Exception):
    """Base exception for SecForge integration errors."""
    pass


class SecForgePermissionError(SecForgeIntegrationError):
    """Raised when project doesn't have access to integration."""
    pass


class SecForgeAccessDeniedError(SecForgePermissionError):
    """
    Raised when the project is not authorized for the requested integration.
    
    This can occur when:
    - Project is not approved for the integration
    - IAM role doesn't have permission to invoke the endpoint
    """
    
    def __init__(self, integration: str, reason: str = ""):
        self.integration = integration
        self.reason = reason
        message = f"Access denied for integration '{integration}'"
        if reason:
            message += f": {reason}"
        super().__init__(message)


class SecForgeBlockedError(SecForgeIntegrationError):
    """Raised when request is blocked due to sensitive data detection."""
    pass


class SecForgeRoleAssumptionError(SecForgeIntegrationError):
    """
    Raised when the SDK cannot assume an integration role.
    
    This typically means the project is not approved for the integration,
    or the trust policy hasn't propagated yet.
    """
    
    def __init__(self, integration: str, role_arn: str, error: str):
        self.integration = integration
        self.role_arn = role_arn
        message = (
            f"Cannot assume role for integration '{integration}': {error}. "
            f"Ensure your project has been approved for this integration."
        )
        super().__init__(message)


# =============================================================================
# Client
# =============================================================================

class SecForgeIntegrations:
    """
    SDK for calling SecForge integration proxy.
    
    Uses IAM role credentials automatically when running on AWS
    (AppRunner, Lambda, EC2, ECS, etc.). No credentials needed in code.
    
    Multi-Integration Support:
    - Automatically detects if running with an integration-specific role
    - For other integrations, assumes the appropriate role automatically
    - Credentials are cached and refreshed before expiry
    
    Example:
        >>> from secforge_sdk import SecForgeIntegrations
        >>> 
        >>> client = SecForgeIntegrations()
        >>> 
        >>> # Call Slack API
        >>> channels = client.slack("GET", "/conversations.list", params={"limit": 100})
        >>> 
        >>> # Call Wiz GraphQL API
        >>> result = client.wiz("POST", "/graphql", json={
        ...     "query": "{ cloudResources(first: 10) { nodes { id name type } } }"
        ... })
        >>> 
        >>> # Call Jira API
        >>> issues = client.jira("GET", "/rest/api/3/search", params={"jql": "project=SEC"})
    """
    
    def __init__(
        self,
        api_url: Optional[str] = None,
        region: str = "eu-central-1",
        timeout: int = 30,
        aws_account_id: Optional[str] = None,
    ):
        """
        Initialize the SecForge SDK.
        
        Args:
            api_url: Override the API Gateway URL (auto-configured from env)
            region: AWS region (default: eu-central-1)
            timeout: Request timeout in seconds (default: 30)
            aws_account_id: AWS account ID for role assumption (auto-detected)
        """
        self.api_url = api_url or os.environ.get(
            "SECFORGE_API_URL",
            "https://gkem4kwc92.execute-api.eu-central-1.amazonaws.com/v1"
        )
        self.region = region
        self.timeout = timeout
        self.service = "execute-api"
        self.aws_account_id = aws_account_id or os.environ.get("AWS_ACCOUNT_ID", "")
        
        # Project ID for role session naming
        self.project_id = os.environ.get("SECFORGE_PROJECT_ID", "unknown")
        
        # Initialize boto3 session for credentials
        self._session = boto3.Session()
        self._instance_credentials: Optional[Credentials] = None
        
        # Cache for assumed role credentials: {integration: (Credentials, expiry)}
        self._assumed_credentials_cache: Dict[str, Tuple[Credentials, datetime]] = {}
        
        # Detect primary integration from instance role
        self._primary_integration = self._detect_primary_integration()
    
    def _detect_primary_integration(self) -> Optional[str]:
        """Detect if running with an integration-specific role."""
        try:
            sts = boto3.client("sts", region_name=self.region)
            identity = sts.get_caller_identity()
            arn = identity.get("Arn", "")
            
            if "assumed-role/" in arn:
                role_name = arn.split("assumed-role/")[1].split("/")[0]
                if role_name.startswith("secforge-integration-") and role_name.endswith("-role"):
                    slug = role_name.replace("secforge-integration-", "").replace("-role", "")
                    logger.debug(f"Detected primary integration: {slug}")
                    return slug
        except Exception as e:
            logger.debug(f"Could not detect primary integration: {e}")
        return None
    
    @property
    def primary_integration(self) -> Optional[str]:
        """The integration that uses instance credentials directly (if any)."""
        return self._primary_integration
    
    @property
    def instance_credentials(self) -> Credentials:
        """Get instance credentials."""
        if self._instance_credentials is None:
            self._instance_credentials = self._session.get_credentials()
        
        if self._instance_credentials is None:
            raise SecForgeIntegrationError(
                "No AWS credentials found. The SecForge SDK requires IAM credentials. "
                "When running on AWS, ensure the service has an IAM role attached. "
                "For local development, configure AWS credentials via environment variables "
                "or AWS CLI profile."
            )
        
        return self._instance_credentials.get_frozen_credentials()
    
    def _get_integration_role_arn(self, integration: str) -> str:
        """Get the IAM role ARN for an integration."""
        if not self.aws_account_id:
            raise SecForgeIntegrationError(
                "AWS_ACCOUNT_ID not configured. Required for assuming integration roles."
            )
        return f"arn:aws:iam::{self.aws_account_id}:role/secforge-integration-{integration}-role"
    
    def _is_credential_expired(self, expiry: datetime) -> bool:
        """Check if credentials need refresh."""
        buffer = timedelta(seconds=CREDENTIAL_REFRESH_BUFFER_SECONDS)
        return datetime.utcnow() >= (expiry - buffer)
    
    def _assume_integration_role(self, integration: str) -> Credentials:
        """Assume the IAM role for a specific integration."""
        role_arn = self._get_integration_role_arn(integration)
        
        try:
            sts = boto3.client("sts", region_name=self.region)
            response = sts.assume_role(
                RoleArn=role_arn,
                RoleSessionName=f"secforge-{self.project_id[:32]}",
                DurationSeconds=DEFAULT_ROLE_DURATION_SECONDS,
            )
            
            creds_dict = response["Credentials"]
            credentials = Credentials(
                access_key=creds_dict["AccessKeyId"],
                secret_key=creds_dict["SecretAccessKey"],
                token=creds_dict["SessionToken"],
            )
            
            expiry = creds_dict["Expiration"].replace(tzinfo=None)
            self._assumed_credentials_cache[integration] = (credentials, expiry)
            
            logger.debug(f"Assumed role for integration: {integration}")
            return credentials
            
        except ClientError as e:
            error_code = e.response.get("Error", {}).get("Code", "")
            if error_code == "AccessDenied":
                raise SecForgeRoleAssumptionError(
                    integration, role_arn,
                    "Access denied - project not approved for this integration"
                )
            else:
                raise SecForgeRoleAssumptionError(
                    integration, role_arn,
                    f"STS error: {e.response.get('Error', {}).get('Message', str(e))}"
                )
    
    def _get_credentials_for_integration(self, integration: str) -> Credentials:
        """Get credentials for calling a specific integration."""
        # Primary integration uses instance credentials directly
        if integration == self._primary_integration:
            return self.instance_credentials
        
        # Check cache for secondary integrations
        cached = self._assumed_credentials_cache.get(integration)
        if cached:
            credentials, expiry = cached
            if not self._is_credential_expired(expiry):
                return credentials
        
        # Assume the integration role
        return self._assume_integration_role(integration)
    
    def _sign_request(
        self,
        method: str,
        url: str,
        body: bytes,
        credentials: Optional[Credentials] = None,
    ) -> Dict[str, str]:
        """Sign a request with AWS SigV4."""
        creds = credentials or self.instance_credentials
        request = AWSRequest(method=method, url=url, data=body)
        SigV4Auth(creds, self.service, self.region).add_auth(request)
        return dict(request.headers)
    
    def _raw(
        self,
        integration: str,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        json_body: Optional[Dict[str, Any]] = None,
        headers: Optional[Dict[str, str]] = None,
        timeout: Optional[int] = None,
    ) -> Dict[str, Any]:
        """
        Internal: forward HTTP request to integration's API.
        
        Args:
            integration: Integration slug (e.g., "slack", "wiz", "jira")
            method: HTTP method (GET, POST, etc.)
            path: API path (e.g., "/conversations.list", "/graphql")
            params: Query parameters
            json_body: JSON request body
            headers: Additional headers
            timeout: Request timeout override
            
        Returns:
            Response data from the integration
        """
        url = f"{self.api_url}/api/proxy/{integration}"
        body_dict = {
            "method": method.upper(),
            "path": path,
        }
        if params:
            body_dict["params"] = params
        if json_body:
            body_dict["body"] = json_body
        if headers:
            body_dict["headers"] = headers
        
        body = json.dumps(body_dict).encode("utf-8")
        
        # Get integration-specific credentials
        try:
            credentials = self._get_credentials_for_integration(integration)
        except SecForgeRoleAssumptionError:
            raise
        except Exception as e:
            raise SecForgeIntegrationError(f"Failed to get credentials: {e}")
        
        # Sign and send request
        req_headers = self._sign_request("POST", url, body, credentials)
        req_headers["Content-Type"] = "application/json"
        
        try:
            response = requests.post(
                url,
                data=body,
                headers=req_headers,
                timeout=timeout or self.timeout,
            )
        except requests.Timeout:
            raise SecForgeIntegrationError(
                f"Request to {integration} {method} {path} timed out"
            )
        except requests.RequestException as e:
            raise SecForgeIntegrationError(f"Request failed: {e}")
        
        # Handle errors
        if response.status_code == 401:
            raise SecForgeAccessDeniedError(
                integration,
                "IAM authentication failed. Check your IAM role has correct permissions."
            )
        elif response.status_code == 403:
            try:
                detail = response.json().get("detail", "")
            except:
                detail = ""
            raise SecForgeAccessDeniedError(
                integration,
                detail or "Your project is not authorized for this integration."
            )
        elif response.status_code == 400:
            try:
                detail = response.json().get("detail", "")
            except:
                detail = ""
            raise SecForgeBlockedError(detail or "Request blocked - sensitive data detected")
        elif response.status_code >= 500:
            raise SecForgeIntegrationError(f"Server error: {response.text}")
        
        response.raise_for_status()
        
        try:
            result = response.json()
        except json.JSONDecodeError:
            raise SecForgeIntegrationError(f"Invalid JSON response: {response.text[:200]}")
        
        if not result.get("success"):
            raise SecForgeIntegrationError(result.get("error", "Unknown error"))
        
        return result.get("data", {})
    
    # =========================================================================
    # Integration Methods
    # =========================================================================
    
    def slack(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        json: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Call Slack API.
        
        Example:
            >>> client.slack("GET", "/conversations.list", params={"limit": 100})
            >>> client.slack("POST", "/chat.postMessage", json={"channel": "C123", "text": "Hello!"})
        """
        return self._raw("slack", method, path, params=params, json_body=json)
    
    def jira(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        json: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Call Jira API.
        
        Example:
            >>> client.jira("GET", "/rest/api/3/search", params={"jql": "project=SEC"})
            >>> client.jira("GET", "/rest/api/3/issue/SEC-123")
        """
        return self._raw("jira", method, path, params=params, json_body=json)
    
    def confluence(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        json: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Call Confluence API.
        
        Example:
            >>> client.confluence("GET", "/rest/api/content", params={"title": "Security Policy"})
        """
        return self._raw("confluence", method, path, params=params, json_body=json)
    
    def github(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        json: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Call GitHub API.
        
        Example:
            >>> client.github("GET", "/repos/org/repo/contents/README.md")
            >>> client.github("GET", "/search/code", params={"q": "password in:file"})
        """
        return self._raw("github", method, path, params=params, json_body=json)
    
    def okta(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        json: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Call Okta API.
        
        Example:
            >>> client.okta("GET", "/api/v1/users", params={"q": "john@example.com"})
        """
        return self._raw("okta", method, path, params=params, json_body=json)
    
    def wiz(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        json: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Call Wiz GraphQL API.
        
        Example:
            >>> client.wiz("POST", "/graphql", json={
            ...     "query": "{ cloudResources(first: 10) { nodes { id name type } } }"
            ... })
        """
        return self._raw("wiz", method, path, params=params, json_body=json)
    
    def datadog(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        json: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Call Datadog API.
        
        Example:
            >>> client.datadog("GET", "/api/v1/dashboard")
        """
        return self._raw("datadog", method, path, params=params, json_body=json)
    
    def grafana(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        json: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Call Grafana API.
        
        Example:
            >>> client.grafana("GET", "/api/dashboards/home")
        """
        return self._raw("grafana", method, path, params=params, json_body=json)
    
    def tryriot(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        json: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Call TryRiot API.
        
        Example:
            >>> client.tryriot("GET", "/api/v1/campaigns")
        """
        return self._raw("tryriot", method, path, params=params, json_body=json)


# =============================================================================
# Convenience Functions
# =============================================================================

_default_client: Optional[SecForgeIntegrations] = None


def get_integrations() -> SecForgeIntegrations:
    """
    Get the default integrations client (singleton).
    
    Example:
        >>> from secforge_sdk import get_integrations
        >>> integrations = get_integrations()
        >>> channels = integrations.slack("GET", "/conversations.list")
    """
    global _default_client
    if _default_client is None:
        _default_client = SecForgeIntegrations()
    return _default_client
