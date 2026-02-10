# Step 2: Retrieve Deployment Logs

## MANDATORY EXECUTION RULES:

- ALWAYS use MCP tool `get_deployment_logs` to get real logs
- NEVER fabricate or assume log content
- FOCUS on finding the FIRST error - later errors are often cascading effects
- LOOK for Python tracebacks, especially the last line with the actual exception

## YOUR TASK:

Retrieve recent deployment logs and identify the error that caused the failure.

---

## EXECUTION SEQUENCE:

### 1. Call MCP Tool

Use the `get_deployment_logs` tool from the `secforge` MCP server:

```
Tool: get_deployment_logs
Arguments: {
  "lines": 100  // Get last 100 lines
}
```

### 2. Parse Response

The response will contain:
- `logs`: Array of log lines with timestamps
- `log_group`: CloudWatch log group name
- `log_stream`: Specific log stream

### 3. Identify the Error

**Scan logs for these patterns (in order of priority):**

1. **Python Traceback** - Look for `Traceback (most recent call last):`
   - The LAST line of a traceback contains the actual error
   - Example: `ModuleNotFoundError: No module named 'httpx'`

2. **Startup Errors** - Look for errors during uvicorn/gunicorn startup
   - Example: `ERROR: Application startup failed`

3. **Health Check Failures** - Look for health check messages
   - Example: `Health check failed after 10 retries`

4. **Import Errors** - Usually appear early in logs
   - Example: `ImportError: cannot import name 'foo'`

5. **Permission Errors** - File or IAM issues
   - Example: `PermissionError: [Errno 13] Permission denied`

### 4. Report Findings

Present the log analysis to the user:

```
## Log Analysis

**Log Source:** [log_group]/[log_stream]
**Time Range:** [first_timestamp] to [last_timestamp]

### Error Found:

[Quote the relevant error lines from the logs]

### Error Type: [ErrorType]

[Brief explanation of what this error means]

Proceeding to diagnosis and fix...
```

---

## LOG PARSING TIPS

### Finding Python Tracebacks

A Python traceback looks like:
```
Traceback (most recent call last):
  File "/app/main.py", line 10, in <module>
    from httpx import Client
ModuleNotFoundError: No module named 'httpx'
```

The important parts are:
- **File path**: `/app/main.py`
- **Line number**: `line 10`
- **Error type**: `ModuleNotFoundError`
- **Error message**: `No module named 'httpx'`

### Health Check Failures

These appear as:
```
Health check on path '/api/health' failed
Deployment rolled back after health check failures
```

This means the app started but didn't respond to health checks in time.

### Startup Timeouts

```
Container failed to start within 120 seconds
```

This means the app took too long to start or crashed during startup.

---

## NEXT STEP

After identifying the error, load `./step-03-diagnose-fix.md` with the error information.
