"""
SecForge SDK - Integration proxy client for SecForge projects.

Provides authenticated access to third-party integrations (Slack, Jira, Wiz, etc.)
via SecForge's IAM-secured proxy.

Usage:
    from secforge_sdk import SecForgeIntegrations
    
    client = SecForgeIntegrations()
    
    # Call Slack API
    channels = client.slack("GET", "/conversations.list", params={"limit": 100})
    
    # Call Wiz GraphQL API  
    result = client.wiz("POST", "/graphql", json={
        "query": "{ cloudResources(first: 10) { nodes { id name } } }"
    })
"""

from secforge_sdk.client import (
    SecForgeIntegrations,
    get_integrations,
    SecForgeIntegrationError,
    SecForgePermissionError,
    SecForgeAccessDeniedError,
    SecForgeBlockedError,
    SecForgeRoleAssumptionError,
)

__all__ = [
    "SecForgeIntegrations",
    "get_integrations",
    "SecForgeIntegrationError",
    "SecForgePermissionError", 
    "SecForgeAccessDeniedError",
    "SecForgeBlockedError",
    "SecForgeRoleAssumptionError",
]

__version__ = "0.2.0"

# Async client is optional (requires aiohttp)
try:
    from secforge_sdk.async_client import AsyncSecForgeIntegrations
    __all__.append("AsyncSecForgeIntegrations")
except ImportError:
    # aiohttp not installed, async client not available
    pass
