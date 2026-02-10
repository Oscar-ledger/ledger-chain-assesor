# Step 3: Diagnose and Fix

## MANDATORY EXECUTION RULES:

- ALWAYS provide actionable, copy-paste ready fixes
- NEVER just explain the problem without giving a solution
- ALWAYS include the specific file and line if available
- PROVIDE clear redeploy instructions at the end

## YOUR TASK:

Based on the error identified in Step 2, diagnose the root cause and provide a specific fix.

---

## EXECUTION SEQUENCE:

### 1. Optionally Get Structured Error

If available, use the `get_deployment_error` MCP tool for additional parsed information:

```
Tool: get_deployment_error
Arguments: {}
```

This may provide:
- Structured error type
- Affected file and line number
- Suggested fix

### 2. Match Error Pattern

Match the identified error against known patterns and provide the appropriate fix.

---

## ERROR PATTERN FIXES

### ModuleNotFoundError: No module named 'X'

**Diagnosis:** The Python package 'X' is imported in your code but not listed in `requirements.txt`.

**Fix:**
```bash
# Add to requirements.txt
echo "X>=1.0.0" >> requirements.txt

# Or edit requirements.txt and add:
X>=1.0.0
```

**Common packages and their correct names:**
| Import | Package Name |
|--------|--------------|
| `PIL` | `pillow` |
| `cv2` | `opencv-python` |
| `yaml` | `pyyaml` |
| `sklearn` | `scikit-learn` |

**Redeploy:**
```bash
git add requirements.txt
git commit -m "Add X dependency"
git push origin main
```

---

### SyntaxError: invalid syntax

**Diagnosis:** Python syntax error in your code preventing the app from starting.

**Fix:**
1. Check the file and line number from the traceback
2. Common causes:
   - Missing colon after `if`, `for`, `def`, `class`
   - Unclosed parentheses, brackets, or quotes
   - Using Python 3.10+ syntax on older Python

**Verify locally:**
```bash
python -m py_compile [file.py]
```

**If using Python 3.10+ syntax (match/case, union types `X | Y`):**
- App Runner uses Python 3.11, so this should work
- Check for other syntax issues in the same file

---

### ImportError: cannot import name 'X' from 'Y'

**Diagnosis:** The import path is wrong or there's a circular import.

**Fix:**
1. Check that 'X' is exported from module 'Y'
2. Check for typos in the import statement
3. If circular import: restructure code or use lazy imports

**Check locally:**
```bash
python -c "from Y import X"
```

---

### Health check failed

**Diagnosis:** Your application didn't respond to `/api/health` within the timeout (usually 10 seconds).

**Common causes:**
1. Missing `/api/health` endpoint
2. Slow startup (database connections, large imports)
3. App not binding to correct port

**Fix - Missing endpoint:**
```python
# Add to your FastAPI app (main.py)
@app.get("/api/health")
async def health():
    return {"status": "healthy"}
```

**Fix - Slow startup:**
- Move heavy imports inside functions
- Use connection pooling for database
- Lazy-load large models

**Fix - Wrong port:**
```python
# Ensure app binds to PORT environment variable
import os
port = int(os.environ.get("PORT", 8080))
uvicorn.run(app, host="0.0.0.0", port=port)
```

---

### PermissionError: Permission denied

**Diagnosis:** The app is trying to write to a read-only location or lacks IAM permissions.

**Fix - File write:**
App Runner filesystem is read-only except for `/tmp`. Change write location:
```python
# Instead of
with open("data/cache.json", "w") as f:
    
# Use
with open("/tmp/cache.json", "w") as f:
```

**Fix - IAM permissions:**
Check that the App Runner service has the required IAM permissions for AWS services (S3, Secrets Manager, etc.)

---

### Address already in use (Port 8080)

**Diagnosis:** Something is trying to bind to port 8080 twice.

**Fix:**
Ensure your start command only runs one process:
```yaml
# apprunner.yaml
run:
  command: python -m uvicorn app.main:app --host 0.0.0.0 --port 8080
```

Don't use `&` to background processes or run multiple servers.

---

### ConnectionRefusedError / OperationalError (Database)

**Diagnosis:** Cannot connect to database or external service.

**Fix:**
1. Verify `DATABASE_URL` environment variable is set in SecForge portal
2. Check VPC connector allows outbound connections
3. Verify database is accessible (not in private subnet without NAT)

**Debug locally:**
```bash
# Test connection
python -c "
import os
from sqlalchemy import create_engine
engine = create_engine(os.environ['DATABASE_URL'])
engine.connect()
print('Connected!')
"
```

---

### ROLLBACK_SUCCEEDED

**Diagnosis:** The new deployment failed and App Runner rolled back to the previous working version.

**Note:** Your app is still running (the old version). The error is in the new code you pushed.

**Fix:** Address the underlying error shown in logs, then push again.

---

## OUTPUT FORMAT

After matching the pattern, present the fix to the user:

```markdown
## Diagnosis Complete

### Error
[Error type]: [Error message]

### Root Cause
[Explanation of why this happened]

### Fix

[Specific code or command to fix the issue]

### Apply the Fix

1. Make the change described above
2. Commit: `git add . && git commit -m "Fix: [description]"`
3. Push: `git push origin main`

### Verification

Before pushing, verify locally:
[Command to verify the fix works]

### What Happens Next

After pushing:
- GitHub Actions will trigger
- App Runner will start a new deployment
- Deployment takes 2-3 minutes
- Use `/debug-deployment` again if issues persist
```

---

## WORKFLOW COMPLETE

After providing the fix, the workflow is complete. Offer to:
1. Help implement the fix
2. Monitor the next deployment
3. Debug any other issues
