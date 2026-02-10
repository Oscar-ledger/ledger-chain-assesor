# SecForge SDK

Python SDK for accessing third-party integrations (Slack, Jira, Wiz, GitHub, etc.) via SecForge's IAM-authenticated proxy.

## Quick Start

```python
from secforge_sdk import SecForgeIntegrations

client = SecForgeIntegrations()

# Call Slack API
channels = client.slack("GET", "/conversations.list", params={"limit": 100})

# Call Jira API
issues = client.jira("GET", "/rest/api/3/search", params={"jql": "project=SEC"})

# Call Wiz GraphQL API
result = client.wiz("POST", "/graphql", json={
    "query": "{ cloudResources(first: 10) { nodes { id name type } } }"
})
```

## How It Works

1. **IAM Authentication**: No API keys in code. Uses AWS IAM roles automatically.
2. **Secure Proxy**: All requests go through SecForge's proxy which:
   - Injects credentials securely
   - Scans for sensitive data
   - Logs all API calls
3. **Multi-Integration**: Access multiple integrations with automatic role assumption.

---

## Available Integrations

| Integration | Method | Example |
|-------------|--------|---------|
| **Slack** | `client.slack()` | `client.slack("GET", "/conversations.list")` |
| **Jira** | `client.jira()` | `client.jira("GET", "/rest/api/3/issue/SEC-123")` |
| **Confluence** | `client.confluence()` | `client.confluence("GET", "/rest/api/content")` |
| **GitHub** | `client.github()` | `client.github("GET", "/repos/org/repo/contents/file.py")` |
| **Okta** | `client.okta()` | `client.okta("GET", "/api/v1/users")` |
| **Wiz** | `client.wiz()` | `client.wiz("POST", "/graphql", json={"query": "..."})` |
| **Datadog** | `client.datadog()` | `client.datadog("GET", "/api/v1/dashboard")` |
| **Grafana** | `client.grafana()` | `client.grafana("GET", "/api/dashboards/home")` |
| **TryRiot** | `client.tryriot()` | `client.tryriot("GET", "/api/v1/campaigns")` |

---

## Examples

### Slack

```python
# List channels
channels = client.slack("GET", "/conversations.list", params={"limit": 100})
for channel in channels.get("channels", []):
    print(f"#{channel['name']}")

# Post a message
client.slack("POST", "/chat.postMessage", json={
    "channel": "C0123456789",
    "text": "Hello from SecForge!"
})

# Get channel history
messages = client.slack("GET", "/conversations.history", params={
    "channel": "C0123456789",
    "limit": 50
})
```

### Jira

```python
# Search issues with JQL
issues = client.jira("GET", "/rest/api/3/search", params={
    "jql": "project = SEC AND status = Open",
    "maxResults": 50
})
for issue in issues.get("issues", []):
    print(f"{issue['key']}: {issue['fields']['summary']}")

# Get a specific issue
issue = client.jira("GET", "/rest/api/3/issue/SEC-123")

# Create an issue
new_issue = client.jira("POST", "/rest/api/3/issue", json={
    "fields": {
        "project": {"key": "SEC"},
        "summary": "New security finding",
        "issuetype": {"name": "Bug"}
    }
})
```

### Wiz (GraphQL)

Wiz uses a GraphQL API. The available fields depend on your service account's scopes.

```python
# Query cloud resources (requires read:resources scope)
result = client.wiz("POST", "/graphql", json={
    "query": """
        query GetResources($first: Int!) {
            cloudResources(first: $first) {
                nodes {
                    id
                    name
                    type
                }
                totalCount
            }
        }
    """,
    "variables": {"first": 50}
})

resources = result.get("data", {}).get("cloudResources", {}).get("nodes", [])
for resource in resources:
    print(f"{resource['type']}: {resource['name']}")
```

**Note:** The Wiz GraphQL schema varies by endpoint. Use Wiz's GraphQL explorer to discover available fields for your queries. Common scopes needed:
- `read:resources` - cloudResources query
- `read:issues` - issues query  
- `read:projects` - projects query
- `read:vulnerabilities` - vulnerabilityFindings query

### GitHub

```python
# Get file contents
file = client.github("GET", "/repos/myorg/myrepo/contents/README.md")
import base64
content = base64.b64decode(file["content"]).decode("utf-8")

# Search code
results = client.github("GET", "/search/code", params={
    "q": "password in:file repo:myorg/myrepo"
})
```

---

## Error Handling

```python
from secforge_sdk import SecForgeIntegrations
from secforge_sdk.client import (
    SecForgeAccessDeniedError,   # 403 - Not authorized
    SecForgeBlockedError,        # 400 - Sensitive data detected
    SecForgeRoleAssumptionError, # Can't assume integration role
    SecForgeIntegrationError,    # Other errors
)

client = SecForgeIntegrations()

try:
    result = client.slack("GET", "/conversations.list")
except SecForgeAccessDeniedError as e:
    print(f"Not authorized for {e.integration}: {e.reason}")
    print("Request access through the SecForge portal.")
except SecForgeBlockedError as e:
    print(f"Request blocked: {e}")
except SecForgeRoleAssumptionError as e:
    print(f"Cannot access {e.integration}: project not approved")
except SecForgeIntegrationError as e:
    print(f"Integration error: {e}")
```

---

## Configuration

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| `SECFORGE_API_URL` | Auto-configured | API Gateway URL |
| `SECFORGE_PROJECT_ID` | `unknown` | Project ID for logging |
| `AWS_ACCOUNT_ID` | Auto-detected | AWS account for role assumption |

```python
# Custom configuration
client = SecForgeIntegrations(
    api_url="https://custom.api.gateway.com/v1",
    region="eu-central-1",
    timeout=60,
    aws_account_id="123456789012"
)
```

---

## Authentication

The SDK uses **IAM role credentials** automatically:

| Environment | Credential Source |
|-------------|------------------|
| **App Runner** | Task Role |
| **Lambda** | Execution Role |
| **EC2/ECS** | Instance/Task Role |
| **Local Dev** | AWS CLI credentials |

No API keys or tokens in code. Authentication happens via AWS SigV4 request signing.

### Multi-Integration Support

When your app needs multiple integrations:

1. **Primary integration**: Uses instance role directly (fastest)
2. **Secondary integrations**: SDK assumes the integration-specific role automatically

```python
# If running with 'secforge-integration-slack-role':
# - client.slack() uses instance credentials (fast)
# - client.jira() assumes 'secforge-integration-jira-role' (auto)
```

---

## FastAPI Example

```python
from fastapi import FastAPI, HTTPException
from secforge_sdk import SecForgeIntegrations
from secforge_sdk.client import SecForgeAccessDeniedError

app = FastAPI()
client = SecForgeIntegrations()

@app.get("/api/slack/channels")
def list_slack_channels():
    try:
        result = client.slack("GET", "/conversations.list", params={"limit": 100})
        return {"channels": result.get("channels", [])}
    except SecForgeAccessDeniedError:
        raise HTTPException(403, "Project doesn't have Slack access")

@app.get("/api/wiz/resources")
def list_wiz_resources():
    try:
        result = client.wiz("POST", "/graphql", json={
            "query": "{ cloudResources(first: 50) { nodes { id name type } } }"
        })
        return result.get("data", {})
    except SecForgeAccessDeniedError:
        raise HTTPException(403, "Project doesn't have Wiz access")
```

---

## Troubleshooting

### "Access denied for integration 'X'" (403)

- Your project is not approved for this integration
- Request access through the SecForge portal

### "Cannot assume role for integration 'X'"

- Project not in the integration's trust policy
- Contact SecForge admin to approve your project

### "IAM authentication failed" (401)

- No valid AWS credentials found
- Run `aws sts get-caller-identity` to verify credentials
- Ensure your service has an IAM role attached

### "Request blocked - sensitive data detected" (400)

- Your request contains patterns that look like secrets
- Review your query parameters and body

### Timeout Issues

```python
# Increase timeout for slow APIs
client = SecForgeIntegrations(timeout=120)
```

---

## Support

For issues or access requests, contact the SecForge team or open a ticket in your project repository.
