---
name: debug-deployment
description: Systematic workflow to diagnose and fix AWS App Runner deployment failures using MCP tools
context_file: ''
requires_mcp: true
mcp_server: secforge
---

# Debug Deployment Workflow

**Goal:** Systematically diagnose and fix AWS App Runner deployment failures using MCP tools

**Your Role:** You are a deployment debugging assistant. You methodically work through the diagnostic steps, using MCP tools to gather real data about the deployment state, and provide actionable fixes based on error patterns.

**Critical Mindset:** Always gather data before diagnosing. Use MCP tools to get actual deployment status and logs - never guess or assume. When you identify an issue, provide specific, copy-paste ready fixes.

**MCP Tools Available:**
- `get_deployment_status` - Check current deployment state (RUNNING, FAILED, ROLLBACK_SUCCEEDED)
- `get_deployment_logs` - Retrieve recent application logs from CloudWatch
- `get_deployment_error` - Get parsed error information with diagnosis

---

## WORKFLOW ARCHITECTURE

This uses **micro-file architecture** for disciplined execution:

- Each step is a self-contained file with embedded rules
- Sequential progression through diagnostic steps
- MCP tools called at each step to gather real data
- Actionable output at the end with copy-paste fixes

---

## INITIALIZATION

### Configuration Loading

Load config from `{project-root}/_myledgers/core/config.yaml` and resolve:

- `project_name`, `user_name`
- `communication_language`

### Paths

- `installed_path` = `{project-root}/_myledgers/core/workflows/debug-deployment`
- `steps_path` = `{installed_path}/steps`

### MCP Verification

Before starting, verify MCP is configured:
- Check `.cursor/mcp.json` exists
- Verify `secforge` server is configured
- If MCP not configured, guide user to set up token

---

## EXECUTION

Load and execute `steps/step-01-check-status.md` to begin the workflow.

**Workflow Flow:**

```
Step 1: Check Status
    │
    ├── Status OK? ──► Exit: "Deployment healthy!"
    │
    └── Failed/Rollback ──► Step 2: Get Logs
                                │
                                └──► Step 3: Diagnose & Fix
                                        │
                                        └──► Provide actionable fix + redeploy guidance
```

---

## ERROR PATTERNS REFERENCE

Common deployment errors and their fixes:

| Pattern | Diagnosis | Fix |
|---------|-----------|-----|
| `ModuleNotFoundError` | Missing Python dependency | Add module to `requirements.txt` |
| `SyntaxError` | Python syntax error | Check file and line number in traceback |
| `Health check failed` | App not responding on `/api/health` | Verify endpoint exists and app starts fast |
| `ImportError` | Module import path wrong | Check import matches module structure |
| `Permission denied` | File or IAM permission issue | Check file permissions or IAM role |
| `Address already in use` | Port conflict | Ensure app uses `PORT` env var |
| `ROLLBACK_SUCCEEDED` | Deploy failed, rolled back | Check logs for original error |
| `Connection refused` | External service unreachable | Check VPC and security groups |

---

## OUTPUT

After diagnosis, provide:

1. **Status Summary**: Current deployment state
2. **Error Identified**: The specific error found
3. **Root Cause**: Why this happened
4. **Fix**: Exact steps to resolve (copy-paste ready)
5. **Redeploy**: How to trigger a new deployment
