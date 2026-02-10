# SDK Documentation

This folder contains SDK documentation for MYLEDGERS agents (Pierre/Architect and Meria/Developer).

## Available SDKs

| SDK | File | Description |
|-----|------|-------------|
| **SecForge SDK** | `secforge-sdk.md` | Python SDK for SecForge integrations (Slack, Jira, Confluence, GitHub, Okta, etc.) |

## How Agents Use This

Agents reference SDK docs via memories configured in `_myledgers/_config/agents/`.

Load documentation with:

```
{project-root}/_myledgers/core/resources/sdk/secforge-sdk.md
```

## Quick Reference for Agents

### Authentication
- IAM-based via SigV4 - **never use raw tokens**
- Automatic credential handling on AWS (AppRunner, Lambda, EC2, ECS)

### Clients
- **Sync**: `SecForgeIntegrations()` - for standard Python scripts
- **Async**: `AsyncSecForgeIntegrations()` - for FastAPI and async code

### Available Integrations
Slack, Jira, Confluence, GitHub, Okta, Datadog, Grafana

### Error Handling
```python
from secforge_sdk.client import (
    SecForgeIntegrationError,  # Generic error
    SecForgePermissionError,   # Access denied (403)
    SecForgeBlockedError,      # Request blocked (sensitive data)
)
```

### Example Usage
```python
from secforge_sdk import SecForgeIntegrations

client = SecForgeIntegrations()
channels = client.slack("list_channels", {"limit": 100})
issues = client.jira("search", {"jql": "project = SEC"})
```
