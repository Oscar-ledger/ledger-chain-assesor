# Chain Integration Assessment Tool

> **Status**: ✅ Production Ready | 🚀 Phase 2: Real-time JIRA Integration  
> **Last Updated**: February 5, 2026  
> **Owner**: Oscar MORKE (Staff Product Manager, Developer Ecosystem)  
> **Core repo**: [ledger-sandbox/coin-integration-assesment.secforge.ledger.ai](https://github.com/ledger-sandbox/coin-integration-assesment.secforge.ledger.ai)

AI-powered blockchain integration complexity assessment tool for Ledger. Provides instant assessments for sales conversations and deep technical analysis for engineering teams.

## Quick Start

```bash
npm install
npm run dev
```

Visit http://localhost:3001 (port 3001 so you can run another app on 3000)

## Pages

| Page | URL | Description |
|------|-----|-------------|
| Sales Dashboard | `/sales` | Quick assessments, opportunities, JIRA creation |
| Integration Roadmap | `/roadmap` | Full pipeline view (Kanban, Table, Timeline) |
| CAL Config Generator | `/config` | Generate configs for EVM/Cosmos chains |
| Pipeline Dashboard | `/dashboard` | Stats and overview |
| Technical Docs | `/how` | How it works, architecture |

## Features

### Core Assessment
- **Instant Assessment**: < 1 second rule-based analysis (95% accuracy)
- **AI-Powered Deep Dive**: ~10 second technical assessment (85% accuracy)
- **Confidence Levels**: Know if data is verified (HIGH) or estimated (LOW)
- **Hybrid Approach**: Combine rule-based + web search + AI analysis

### JIRA Integration ⭐ NEW
- **Real-time Data Fetching**: Live JIRA issue data via REST API
- **Tech Assessment Tracking**: Auto-sync tech assessment tickets
- **Board View**: Fetch blockchain opportunities board data
- **One-Click Ticket Creation**: Auto-create tickets from assessments
- **Issue Search**: Advanced JQL search capabilities

### Pipeline Management
- **Pipeline Visibility**: See all WIP, Tech Assessments, Parking Lot chains
- **Status Tracking**: Real-time sync with JIRA ticket status
- **T-Shirt Sizing**: XS/S/M/L/XL effort estimation
- **Launch Calendar**: Track upcoming integration launches

### Developer Tools
- **CAL Generator**: Ready-to-PR configs for EVM/Cosmos chains
- **GitHub Analysis**: Extract integration patterns from Ledger Live repo
- **Document Search**: Search internal documentation

## Environment Variables

```bash
# Required
OPENAI_API_KEY=sk-...        # For AI assessments

# JIRA Integration (Required for real-time data)
JIRA_URL=https://ledgerhq.atlassian.net
JIRA_EMAIL=your@email.com
JIRA_API_TOKEN=ATATT3xFfGF0...  # Atlassian API token

# Optional
GEMINI_API_KEY=...           # Fallback AI provider
SERPER_API_KEY=...           # Real web search (Serper.dev) for combined assess; mock used if unset
AI_PROVIDER=openai           # Default: openai
AI_FALLBACK_PROVIDER=gemini  # Fallback if primary fails

# Data APIs (Future)
COINGECKO_API_KEY=...        # Live prices (TODO)
```

## Data Sources

- **91 Supported Chains** - Ledger wallet/device/enterprise support
- **Pipeline / “Awaiting technical assessment”** - Static list synced from Confluence roadmap (`integration-pipeline.ts`); optional live Jira tech assessment issues when JIRA_* env is set
- **47+ Pipeline Candidates** - Synced from Confluence roadmap
- **21 Historical Records** - Past integration timelines
- **70+ Rule Patterns** - Complexity detection
- **Real-time JIRA Data** - Live tech assessment tickets ⭐ NEW

**Data refresh:** Pipeline is manually synced from Confluence (recommend at least weekly). Run `npm run sync:jira` weekly for a fresh Jira tech-assessment report. See [docs/DATA_SOURCES_AND_REFRESH.md](docs/DATA_SOURCES_AND_REFRESH.md).

## API Endpoints

### Assessment APIs

```bash
# Quick assessment (< 1s, no AI)
POST /api/sales-assess
{"chainName": "Monad"}

# Full assessment (AI-powered)
POST /api/assess
{"chainName": "NewChain"}

# Combined assessment (rule-based + web + AI)
POST /api/combined-assess
{
  "chainName": "NewChain",
  "includeWebSearch": true,
  "includeAI": false
}
```

### JIRA APIs ⭐ NEW

```bash
# Fetch single issue
GET /api/jira/issue/LIVE-24819

# Search issues (JQL)
GET /api/jira/search?jql=project=LIVE AND summary ~ "TECH ASSESSMENT"

# Fetch tech assessments
GET /api/jira/tech-assessments?project=LIVE&maxResults=100

# Get board data (blockchain opportunities)
GET /api/jira/board

# Generic fetch with filters
GET /api/jira/fetch?issueKey=LIVE-24819
GET /api/jira/fetch?search=Rialo&status=Done
GET /api/jira/fetch?project=LIVE&assignee=user@email.com

# Create ticket
POST /api/jira/create-ticket
{
  "chainName": "Pharos",
  "complexity": "MEDIUM",
  "priority": "P2",
  "estimatedWeeks": 8
}
```

### Other APIs

```bash
# GitHub analysis
GET /api/github-analyze?action=all

# Document search
POST /api/documents/search
{"query": "blockchain integration"}
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI Models**: OpenAI GPT-4o/5, Gemini 1.5 Pro
- **APIs**: JIRA REST API, GitHub API, ChainList API

## Project Status

### ✅ Phase 1: Core Assessment (Complete)
- Rule-based assessment engine
- AI-powered deep analysis
- Pipeline visibility
- JIRA ticket creation

### 🚀 Phase 2: Real-time JIRA Integration (In Progress)
- ✅ JIRA REST API integration
- ✅ Real-time issue fetching
- ✅ Tech assessment tracking
- ✅ Board data sync
- ⏳ LLM-based ticket pairing (Next)
- ⏳ Early estimation automation (Next)

### 📋 Phase 3: Data Quality & Automation (Planned)
- Real web search (Tavily API)
- Live price data (CoinGecko)
- Automated Confluence sync
- Slack integration

## Documentation

- **README.md** (this file) - Quick start, features, API reference
- **INTERNAL.md** - Architecture, data sources, developer guide
- **BUILD.md** - Setup instructions, deployment guide
- **docs/LATEST_DATA_SYNC.md** - Latest data sync status

## Contributing

See `INTERNAL.md` for:
- Full architecture diagrams
- Data source audit
- Mock data locations
- Improvement roadmap
- Environment setup details
