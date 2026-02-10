# coin-integration-assesment

Created from BMAD Light template

## Project Info

| Field | Value |
|-------|-------|
| **Owner** | oscar.morke (oscar.morke@ledger.fr) |
| **Team** | oscar-morke-team |
| **Classification** | C1 (Internal - Green) |
| **Created** | 2026-02-10 |

## Access

- **Production URL:** [https://coin-integration-assesment.secforge.stg.security.ledger.com/](https://coin-integration-assesment.secforge.stg.security.ledger.com/)
- **Okta Groups:** All-Ledger

## Development

```bash
# Clone and run locally
git clone https://github.com/ledger-sandbox/coin-integration-assesment.secforge.ledger.ai
cd coin-integration-assesment.secforge.ledger.ai

# Backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend (if applicable)
cd frontend
npm install
npm run dev
```

## Architecture

This app uses the standard SecForge stack:
- **Backend:** FastAPI (Python 3.11)
- **Frontend:** React + Vite + Tailwind CSS
- **Infrastructure:** AWS App Runner + RDS (optional)
- **Auth:** Okta SSO via AWS Verified Access

## Contributing

1. Create a feature branch
2. Make your changes
3. Open a Pull Request
4. Get approval from CODEOWNERS

---

🚀 Built with [SecForge](https://secforge.ledger.ai) - Ledger's Internal App Platform
