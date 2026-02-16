# Ledger Chain Integration Assessment - Internal Documentation

> **Last Updated**: February 5, 2026  
> **Owner**: Oscar MORKE (Staff Product Manager, Developer Ecosystem)  
> **Status**: ✅ Production Ready (Sales Flow) | 🚀 Phase 2: Real-time JIRA Integration | ⚠️ AI Needs Real Web Search  
> **Core repo**: [ledger-sandbox/coin-integration-assesment.secforge.ledger.ai](https://github.com/ledger-sandbox/coin-integration-assesment.secforge.ledger.ai) — work and push from here.

---

## Table of Contents

1. [Project Summary](#project-summary)
2. [Architecture](#architecture)
3. [Data Sources](#data-sources)
4. [API Reference](#api-reference)
5. [Developer Audit](#developer-audit)
6. [Improvement Roadmap](#improvement-roadmap)
7. [Environment Setup](#environment-setup)

---

## Project Summary

Automated blockchain integration assessment tool with two stages:

| Stage | Type | Speed | Accuracy | Use Case |
|-------|------|-------|----------|----------|
| Stage 1 | Rule-based | < 1s | 95% | Sales conversations |
| Stage 2 | AI-powered | ~10s | 85% | Technical deep-dive |

### Key Metrics

| Metric | Count | Notes |
|--------|-------|--------|
| Chains in app DB | 88+ | `ledger-support.ts`; update from internal docs |
| Pipeline Candidates | 47 | `integration-pipeline.ts`; manual Confluence sync |
| Historical Records | 21 | `integration-database.ts` |
| Rule Patterns | 70+ | Static |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                    FRONTEND                                          │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  /sales              /dashboard            /config              /roadmap             │
│  Sales Opportunities  Pipeline Overview    CAL Config Gen       Integration Roadmap  │
│  /how                                                                                │
│  Technical Docs                                                                      │
└────────────┬────────────────┬────────────────┬────────────────┬─────────────────────┘
             │                │                │                │
             ▼                ▼                ▼                ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                  API LAYER                                           │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  ASSESSMENT APIs:              JIRA APIs (NEW ⭐):          OTHER APIs:            │
│  /api/sales-assess             /api/jira/fetch              /api/github-analyze    │
│  /api/assess                   /api/jira/search             /api/documents/search │
│  /api/combined-assess         /api/jira/tech-assessments                            │
│                                /api/jira/board                                       │
│                                /api/jira/issue/[key]                                 │
│                                /api/jira/create-ticket                               │
└────────────┬────────────────┬────────────────┬──────────────────────────────────────┘
             │                │                │
             ▼                ▼                ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                DATA SOURCES                                          │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  INTERNAL (Real):               EXTERNAL (API):           AI MODELS:                │
│  ├── ledger-support.ts          ├── JIRA REST API ⭐     ├── OpenAI GPT-4o/5       │
│  ├── integration-pipeline.ts   ├── DeFiLlama (TVL)       ├── Gemini 1.5 Pro       │
│  ├── integration-database.ts    ├── ChainList (metadata)  └── Fallback chain        │
│  ├── launch-calendar.ts         ├── CoinGecko (MOCK)                               │
│  └── rule-based-assessment.ts    └── Web Search (MOCK)                               │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

### Query Chain (Deterministic Assessment)

```
1. getChainSupport()      → Ledger Support DB (ledger-support.ts) → 98% confidence
2. isChainSupported()     → Integration History (21 records)  → 95% confidence
3. getPipelineCandidate() → Pipeline (47 candidates)          → 80% confidence
4. assessChainComplexity()→ Rule-based patterns (70+ rules)   → 50% confidence
```

---

## Data Sources

**Data correctness, refresh cadence, and live API/MCP:** see **[docs/DATA_SOURCES_AND_REFRESH.md](docs/DATA_SOURCES_AND_REFRESH.md)**.

**Integration complexity rules, APIs in use, firmware/sign-off, and blockchain docs as input:** see **[docs/INTEGRATION_RULES_AND_APIS.md](docs/INTEGRATION_RULES_AND_APIS.md)** (living document for developers).

### ✅ REAL DATA (Production Ready)

| Source | File | Records | Updated | Live? |
|--------|------|---------|---------|--------|
| Ledger Support DB | `ledger-support.ts` | 88+ chains | Edit file | No (static) |
| Integration Pipeline | `integration-pipeline.ts` | 47 candidates | Manual Confluence sync | No (static) |
| Integration History | `integration-database.ts` | 21 records | Edit file | No (static) |
| Launch Calendar | `launch-calendar.ts` | 15 events | Edit file | No (static) |
| Rule Patterns | `rule-based-assessment.ts` | 70+ rules | Static | No |
| Jira (tech assessment, board, issues) | REST API | — | When JIRA_* set | **Yes** |

### 🔴 MOCK DATA (Needs Fix)

| Source | File | Issue | Fix | Effort |
|--------|------|-------|-----|--------|
| Web Search | `web-search.ts:170-195` | Returns fake URLs | Add Tavily API | 2 days |
| Price Data | `blockchain-data.ts:265-276` | Hardcoded 2025 | Add CoinGecko | 1 day |
| TVL Rankings | `blockchain-data.ts` | Static list | Add DeFiLlama | 1 day |

### Data Freshness Strategy

| Data | Update Method | Frequency | Status |
|------|---------------|-----------|--------|
| Ledger Support DB | Manual edit | When chains added | ✅ Active |
| Integration Pipeline | Manual + JIRA sync | Weekly | ✅ Active |
| JIRA Tech Assessments | Real-time API | On-demand | ✅ **NEW** |
| JIRA Board Data | Real-time API | On-demand | ✅ **NEW** |
| Launch Calendar | Google Sheets sync | Weekly | ✅ Active |
| Prices/TVL | API call | Real-time (TODO) | ⏳ Planned |
| Pipeline costs (tShirtToCost) | `integration-pipeline.ts` | Last updated: Feb 2026 | ✅ Active |

---

## API Reference

The **API Reference** in this repo documents **this tool’s REST endpoints** (sales-assess, assess, Jira, combined-assess, etc.). It is not the API reference of external chains or Ledger device apps.

**Chain / SDK references:** For Ledger device app and chain docs, see e.g. [LedgerHQ/app-bitcoin-new](https://github.com/LedgerHQ/app-bitcoin-new) (Bitcoin app – PSBT, descriptors). The app injects relevant Ledger reference repos into AI prompts via `app/config/reference-repos.ts`.

### `POST /api/sales-assess` (Stage 1)

**Purpose:** Fast, deterministic assessment for sales

**Request:**
```json
{ "chainName": "Monad" }
```

**Response:**
```json
{
  "chainName": "Monad",
  "complexity": "LOW",
  "estimatedWeeks": 0,
  "source": {
    "primary": "Ledger Support Database",
    "confidence": "HIGH",
    "confidencePercent": 98,
    "verifiedBy": ["Internal DB", "Production Data"]
  },
  "trustIndicators": {
    "isVerified": true,
    "needsTechAssessment": false
  }
}
```

**AI Used:** ❌ None (deterministic)

---

### `POST /api/assess` (Stage 2)

**Purpose:** AI-powered technical assessment

**Request:**
```json
{
  "chainName": "NewChain",
  "technicalDetails": { ... },
  "aiProvider": "openai",
  "aiModel": "gpt-4o"
}
```

**AI Used:** ✅ OpenAI or Gemini (streaming)

---

### Pipeline & questionnaire

**Canonical pipeline (candidate list):** [BI database](https://ledgerhq.atlassian.net/wiki/spaces/BI/database/6144852417) — **retrieve via MCP** when syncing. Most important source; keep `integration-pipeline.ts` in sync from here.

#### `GET /api/pipeline/awaiting-assessment`

**Purpose:** Merged list of chains “awaiting technical assessment” from Confluence pipeline + live Jira (when configured).

**Response:** `{ pipeline, jira, merged, jiraConfigured }` — use `merged` for UI; each item has `chainName`, `source: 'pipeline' | 'jira'`, optional `jiraTicket`, `tier`, `tShirtSize`.

#### `POST /api/assess/upload-questionnaire`

**Purpose:** Extract text from a PDF technical assessment questionnaire for use in Stage 2.

**Request:** `multipart/form-data`, field `file` (PDF, max 10MB).

**Response:** `{ text, pages?, filename }`. Pass `text` as `rawQuestionnaireData` in `POST /api/assess` to include in the AI prompt.

---

### JIRA Integration APIs ⭐ NEW

#### `GET /api/jira/fetch`

**Purpose:** Fetch JIRA issues with flexible filtering

**Query Parameters:**
- `issueKey`: Fetch specific issue (e.g., `LIVE-24819`)
- `search`: Search term for summary/description
- `jql`: Raw JQL query
- `project`: Project key (default: `LIVE`)
- `status`: Filter by status
- `assignee`: Filter by assignee email
- `maxResults`: Max results (default: 50)

**Examples:**
```bash
GET /api/jira/fetch?issueKey=LIVE-24819
GET /api/jira/fetch?search=Rialo&status=Done
GET /api/jira/fetch?jql=project=LIVE AND summary ~ "TECH ASSESSMENT"
```

#### `GET /api/jira/tech-assessments`

**Purpose:** Fetch all tech assessment issues formatted for pipeline

**Query Parameters:**
- `project`: Project key (default: `LIVE`)
- `maxResults`: Max results (default: 100)

**Response:**
```json
{
  "success": true,
  "total": 10,
  "assessments": [
    {
      "chainName": "Rialo",
      "jiraTicket": "LIVE-24819",
      "status": "COMPLETED",
      "jiraStatus": "Done",
      "priority": "High",
      "assignee": { "name": "Livio AIT-ALI", "email": "..." },
      "url": "https://ledgerhq.atlassian.net/browse/LIVE-24819"
    }
  ]
}
```

#### `GET /api/jira/board`

**Purpose:** Get blockchain opportunities board data organized by columns

**Response:** Board data similar to Confluence database view with columns:
- New
- Tech Assessment
- Solution Presentation
- Negotiation
- Engaged
- Won by Sales

#### `GET /api/jira/issue/[key]`

**Purpose:** Fetch single JIRA issue by key

**Example:** `GET /api/jira/issue/LIVE-24819`

#### `GET /api/jira/search`

**Purpose:** Advanced JQL search with custom fields

**Query Parameters:**
- `jql`: JQL query (required)
- `fields`: Comma-separated field list
- `maxResults`: Max results (default: 100)
- `startAt`: Pagination offset (default: 0)

#### `POST /api/jira/create-ticket`

**Purpose:** Auto-create JIRA ticket from assessment

**Request:**
```json
{
  "chainName": "Pharos",
  "complexity": "MEDIUM",
  "priority": "P2",
  "estimatedWeeks": 8
}
```

**Requires:** `JIRA_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN` env vars

---

## Developer Audit

### AI Model Configuration

```typescript
// app/lib/ai-provider.ts
const PROVIDERS = {
  openai: {
    models: ['gpt-5', 'gpt-4o', 'gpt-4-turbo'],
    default: 'gpt-4o'
  },
  gemini: {
    models: ['gemini-1.5-pro', 'gemini-1.5-flash'],
    default: 'gemini-1.5-pro'
  }
};
```

### Where AI is Used

| Endpoint | AI Used | Purpose |
|----------|---------|---------|
| `/api/sales-assess` | ❌ Never | Fast deterministic |
| `/api/assess` | ✅ Always | Deep analysis |
| `/api/combined-assess` | ⚡ Optional | Controlled by flag |

### Data Quality Score

```
Ledger Support DB    ████████████ 100%
Integration History  ████████████ 100%
Integration Pipeline ██████████░░  85%
Rule-Based Patterns  ████████████  95%
Web Search          ░░░░░░░░░░░░   0%  ⚠️ MOCK
Price Data          ██████░░░░░░  50%  ⚠️ STALE

Overall Production Readiness: 72%
```

### Critical Issues

1. **Web Search is MOCK** - AI may hallucinate based on fake URLs
2. **Price Data is Stale** - Market cap rankings may be wrong
3. **No Feedback Loop** - Assessments not validated against actual outcomes

---

## Improvement Roadmap

### ✅ Phase 1: Core Assessment (Complete)

- [x] Confidence levels for sales trust
- [x] One-click JIRA creation
- [x] ChainList auto-lookup
- [x] Rule-based assessment engine
- [x] AI-powered deep analysis
- [x] Pipeline visibility

### 🚀 Phase 2: Real-time JIRA Integration (In Progress)

- [x] JIRA REST API integration
- [x] Real-time issue fetching (`/api/jira/fetch`)
- [x] Tech assessment tracking (`/api/jira/tech-assessments`)
- [x] Board data sync (`/api/jira/board`)
- [x] Issue search with JQL (`/api/jira/search`)
- [x] Single issue fetch (`/api/jira/issue/[key]`)
- [ ] LLM-based ticket pairing and early estimation ⏳ **NEXT**
- [ ] Automated status updates from JIRA ⏳
- [ ] Confluence database sync (limited API access) ⏳

### 📋 Phase 3: Data Quality & Automation (Planned)

- [ ] Implement Tavily web search API
- [ ] Add CoinGecko live prices
- [ ] Add DeFiLlama TVL rankings
- [ ] Competitor analysis field
- [ ] Weekly automated JIRA/Confluence sync
- [ ] Auto GitHub PR creation
- [ ] Slack `/assess` command
- [ ] PDF export for sales

### 🎯 Phase 4: Advanced Features (Future)

- [ ] Multi-chain batch assessment
- [ ] Historical trend analysis
- [ ] Cost estimation automation
- [ ] Integration timeline prediction
- [ ] Risk assessment scoring

### Success Metrics

| Metric | Current | Target | Status |
|--------|---------|--------|--------|
| Assessment response time | ~10 sec | < 5 sec | ⏳ In progress |
| Data sources REAL | 7/9 (78%) | 9/9 (100%) | 🚀 Improving |
| JIRA tickets auto-created | 0% | 80% | ⏳ Planned |
| Real-time JIRA sync | ✅ Working | 100% uptime | ✅ Complete |
| Tech assessments tracked | ✅ 10+ | All active | ✅ Complete |

---

## Environment Setup

### Required

```bash
OPENAI_API_KEY=sk-...        # For AI assessments
```

### Optional

```bash
# AI
GEMINI_API_KEY=...           # Fallback AI provider
AI_PROVIDER=openai           # Default: openai
AI_FALLBACK_PROVIDER=gemini  # Fallback if primary fails

# JIRA (for auto ticket creation)
JIRA_URL=https://ledgerhq.atlassian.net
JIRA_EMAIL=your@email.com
JIRA_API_TOKEN=...

# Data APIs (TODO)
TAVILY_API_KEY=...           # Real web search
COINGECKO_API_KEY=...        # Live prices
```

### MCP Configuration

```json
{
  "mcpServers": {
    "atlassian-mcp-server": {
      "command": "npx",
      "args": ["-y", "@anthropic/atlassian-mcp-server"]
    }
  }
}
```

Cloud ID: `5576c6af-2aa6-451e-b92d-9c02363b46fa`

### JIRA Configuration

**Required Environment Variables:**
```bash
JIRA_URL=https://ledgerhq.atlassian.net
JIRA_EMAIL=your.email@ledger.fr
JIRA_API_TOKEN=ATATT3xFfGF0...  # Get from Atlassian account settings
```

**API Token Setup:**
1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Copy token and add to `.env.local`

**JIRA Project:**
- Project Key: `LIVE`
- Board: Blockchain Opportunities
- Confluence Space: `BI` (Blockchain Integration)

---

## File Structure

```
app/
├── lib/
│   ├── ledger-support.ts         ✅ 91 supported chains
│   ├── rule-based-assessment.ts  ✅ 70+ patterns
│   ├── integration-database.ts   ✅ 21 historical records
│   ├── integration-pipeline.ts   ✅ 47 pipeline candidates
│   ├── launch-calendar.ts        ✅ Launch events
│   ├── ai-provider.ts            ✅ OpenAI + Gemini
│   ├── jira-client.ts            ✅ JIRA API client ⭐ NEW
│   ├── jira-sync.ts              ✅ JIRA sync utilities ⭐ NEW
│   ├── web-search.ts             ⚠️ MOCK data
│   └── blockchain-data.ts        ⚠️ Partial mock
├── api/
│   ├── sales-assess/route.ts     ✅ Stage 1 API
│   ├── assess/route.ts           ✅ Stage 2 API
│   ├── combined-assess/route.ts  ✅ Hybrid API
│   ├── jira/                      ✅ JIRA Integration APIs ⭐ NEW
│   │   ├── fetch/route.ts        ✅ Generic fetch
│   │   ├── search/route.ts       ✅ JQL search
│   │   ├── tech-assessments/route.ts ✅ Tech assessments
│   │   ├── board/route.ts         ✅ Board data
│   │   ├── issue/[key]/route.ts   ✅ Single issue
│   │   └── create-ticket/route.ts ✅ Create ticket
│   ├── github-analyze/route.ts   ✅ GitHub scraper
│   └── documents/                 ✅ Document search
└── components/
    ├── sales-opportunities.tsx   ✅ Sales dashboard
    ├── integration-roadmap.tsx   ✅ Pipeline view
    ├── config-generator.tsx      ✅ CAL config
    └── assessment-result-card.tsx ✅ Rich results
```

---

## Contacts

| Role | Name | Slack |
|------|------|-------|
| Product | Oscar MORKE | @Oscar MORKE |
| Sales | Pablo VALLES | @Pablo VALLES |
| Backend | Jean-Michel MAS | @Jean-Michel MAS |

---

*This is internal documentation. For external/public docs, see README.md*

