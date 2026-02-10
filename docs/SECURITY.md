# Security – secrets and environment variables

**Do not commit secrets or real environment values.**

## What is safe to commit

- **`.env.example`** – Template with placeholders only (e.g. `your_openai_or_azure_api_key_here`, `your-domain.atlassian.net`). No real keys, tokens, or org-specific endpoints.
- **Code** that reads from `process.env.*` and fails or warns when unset. No fallbacks to real secrets.

## What must never be committed

- **`.env`**, **`.env.local`**, or any file containing real:
  - `OPENAI_API_KEY`, `AZURE_OPENAI_*`, `GEMINI_API_KEY`
  - `JIRA_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN`
  - `GITHUB_TOKEN`, `SERPER_API_KEY`
- **Private keys** (`.pem`, `.key`, `.p12`, `.pfx`) or **credential files** (`secrets.json`, `credentials.json`).

## .gitignore

The repo ignores:

- `.env`, `.env.local`, `.env.*.local`, `.env.development`, `.env.production`, `.env.ci`, `.env.test`
- `*.pem`, `*.key`, `*.p12`, `*.pfx`, `secrets.json`, `credentials.json`, `**/secrets/`

## Before pushing

1. Run: `git status` and ensure no `.env` or secret files are staged.
2. Run: `git diff --cached -- .env.example` and confirm only placeholders, no real values.
3. Ensure CI/deploy uses secrets from the environment or a vault, not from the repo.
