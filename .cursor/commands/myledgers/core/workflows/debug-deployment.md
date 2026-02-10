---
name: 'debug-deployment'
description: 'Systematic workflow to debug deployment failures using MCP'
---

<workflow-activation>
1. LOAD the workflow from @_myledgers/core/workflows/debug-deployment/workflow.md
2. READ its entire contents and follow ALL steps
3. This workflow uses MCP tools to diagnose and fix deployment issues
4. You have access to these MCP tools from the `secforge` server:
   - `get_deployment_status`: Check deployment state
   - `get_deployment_logs`: Get application logs
   - `get_deployment_error`: Get parsed error info
5. Follow the step-by-step process starting with step-01-check-status.md
6. ALWAYS use MCP tools to get real data - never guess
</workflow-activation>
