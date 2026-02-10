# Step 1: Check Deployment Status

## MANDATORY EXECUTION RULES:

- ALWAYS use MCP tool `get_deployment_status` to get real data
- NEVER guess or assume deployment state
- ALWAYS speak in user's `communication_language`
- BRANCH based on actual status returned

## YOUR TASK:

Call the MCP tool to check the current deployment status and determine next steps.

---

## EXECUTION SEQUENCE:

### 1. Call MCP Tool

Use the `get_deployment_status` tool from the `secforge` MCP server:

```
Tool: get_deployment_status
Arguments: {} (no arguments needed - uses project context)
```

### 2. Parse Response

The response will contain:
- `status`: Current service status (RUNNING, PAUSED, DELETE_FAILED, etc.)
- `last_operation`: Most recent operation result
  - `status`: SUCCEEDED, FAILED, ROLLBACK_SUCCEEDED, ROLLBACK_FAILED, IN_PROGRESS
  - `type`: CREATE, UPDATE, DELETE, PAUSE, RESUME
  - `started_at`: When operation started
  - `ended_at`: When operation ended (if complete)

### 3. Branch Based on Status

**If status is healthy (RUNNING + last operation SUCCEEDED):**

```
Your deployment is healthy!

Status: RUNNING
Last deployment: SUCCEEDED at [timestamp]

No issues detected. Your application is running normally.

If you're still experiencing issues, they may be application-level bugs rather than deployment problems.
Would you like me to help debug something specific?
```

**EXIT WORKFLOW** - No further steps needed.

---

**If status shows failure (FAILED, ROLLBACK_SUCCEEDED, ROLLBACK_FAILED):**

```
Deployment issue detected.

Status: [status]
Last operation: [operation_type] - [operation_status]
Time: [timestamp]

I'll retrieve the logs to identify the specific error...
```

**CONTINUE** to `step-02-get-logs.md`

---

**If status shows in progress (IN_PROGRESS):**

```
Deployment is currently in progress.

Status: [status]
Operation: [operation_type]
Started: [timestamp]

The deployment is still running. This typically takes 2-3 minutes.

Would you like me to:
1. Wait and check again in 30 seconds?
2. Show you how to monitor in the SecForge portal?
```

**PAUSE** - Offer to recheck or wait.

---

## STATUS REFERENCE

| Status | Meaning | Action |
|--------|---------|--------|
| RUNNING + SUCCEEDED | All good | Exit - healthy |
| RUNNING + FAILED | Running old version, new deploy failed | Continue diagnosis |
| RUNNING + ROLLBACK_SUCCEEDED | Failed and rolled back | Continue diagnosis |
| OPERATION_IN_PROGRESS | Currently deploying | Wait and recheck |
| PAUSED | Service paused | Ask if intentional |
| DELETE_FAILED | Deletion failed | Escalate |

---

## NEXT STEP

If continuing diagnosis, load `./step-02-get-logs.md`
