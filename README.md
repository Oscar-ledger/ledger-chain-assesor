# Chain Integration Assessment Tool

Blockchain integration assessment tool for Ledger.

## Quick Start

```bash
npm install
npm run dev
```

Visit http://localhost:3000

## Pages

| Page | URL | Description |
|------|-----|-------------|
| Sales Dashboard | `/sales` | Quick assessments, opportunities, JIRA creation |
| Integration Roadmap | `/roadmap` | Full pipeline view (Kanban, Table, Timeline) |
| CAL Config Generator | `/config` | Generate configs for EVM/Cosmos chains |
| Pipeline Dashboard | `/dashboard` | Stats and overview |
| Technical Docs | `/how` | How it works, architecture |

## Features

- **Instant Assessment**: < 1 second rule-based analysis
- **Confidence Levels**: Know if data is verified (HIGH) or estimated (LOW)
- **One-Click JIRA**: Auto-create tickets from assessments
- **Pipeline Visibility**: See all WIP, Tech Assessments, Parking Lot chains
- **CAL Generator**: Ready-to-PR configs for new chains

## Environment Variables

```bash
# Required
OPENAI_API_KEY=sk-...

# Optional
GEMINI_API_KEY=...           # Fallback AI
JIRA_URL=https://ledgerhq.atlassian.net
JIRA_EMAIL=your@email.com
JIRA_API_TOKEN=...
```

## Data Sources

- **91 Supported Chains** - Ledger wallet/device/enterprise support
- **47 Pipeline Candidates** - From Confluence roadmap
- **21 Historical Records** - Past integration timelines
- **70+ Rule Patterns** - Complexity detection

## API Endpoints

```bash
# Quick assessment (< 1s, no AI)
POST /api/sales-assess
{"chainName": "Monad"}

# Full assessment (AI-powered)
POST /api/assess
{"chainName": "NewChain"}

# Create JIRA ticket
POST /api/jira/create-ticket
{"chainName": "Pharos", "complexity": "MEDIUM", "priority": "P2", "estimatedWeeks": 8}
```

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- OpenAI / Gemini APIs

## Internal Documentation

See `INTERNAL.md` for:
- Full architecture diagrams
- Data source audit
- Mock data locations
- Improvement roadmap
- Environment setup details
