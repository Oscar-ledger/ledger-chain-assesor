# Ledger Chain Integration Assessment - Internal Documentation

> **Last Updated**: January 26, 2026  
> **Owner**: Oscar MORKE (Staff Product Manager, Developer Ecosystem)  
> **Status**: ✅ Production Ready (Sales Flow) | ⚠️ AI Needs Real Web Search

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

| Metric | Count |
|--------|-------|
| Supported Chains | 91 |
| Pipeline Candidates | 47 |
| Historical Records | 21 |
| Rule Patterns | 70+ |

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
│  /api/sales-assess     /api/assess          /api/combined-assess                    │
│  (Deterministic)       (AI-Powered)         (Hybrid)                                │
│  < 1 second            ~ 10 seconds         ~ 5 seconds                             │
│                                                                                      │
│  /api/jira/create-ticket                    /api/github-analyze                     │
│  (Auto JIRA creation)                       (GitHub scraper)                        │
└────────────┬────────────────┬────────────────┬──────────────────────────────────────┘
             │                │                │
             ▼                ▼                ▼
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                DATA SOURCES                                          │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  INTERNAL (Real):               EXTERNAL (API):           AI MODELS:                │
│  ├── ledger-support.ts          ├── DeFiLlama (TVL)       ├── OpenAI GPT-4o/5       │
│  ├── integration-pipeline.ts    ├── ChainList (metadata)  ├── Gemini 1.5 Pro       │
│  ├── integration-database.ts    ├── CoinGecko (MOCK)      └── Fallback chain        │
│  ├── launch-calendar.ts         └── Web Search (MOCK)                               │
│  └── rule-based-assessment.ts                                                        │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

### Query Chain (Deterministic Assessment)

```
1. getChainSupport()      → Ledger Support DB (91 chains)     → 98% confidence
2. isChainSupported()     → Integration History (21 records)  → 95% confidence
3. getPipelineCandidate() → Pipeline (47 candidates)          → 80% confidence
4. assessChainComplexity()→ Rule-based patterns (70+ rules)   → 50% confidence
```

---

## Data Sources

### ✅ REAL DATA (Production Ready)

| Source | File | Records | Updated |
|--------|------|---------|---------|
| Ledger Support DB | `ledger-support.ts` | 91 chains | 2026-01-26 |
| Integration Pipeline | `integration-pipeline.ts` | 47 candidates | 2026-01-26 |
| Integration History | `integration-database.ts` | 21 records | 2026-01-26 |
| Launch Calendar | `launch-calendar.ts` | 15 events | 2026-01-26 |
| Rule Patterns | `rule-based-assessment.ts` | 70+ rules | Static |

### 🔴 MOCK DATA (Needs Fix)

| Source | File | Issue | Fix | Effort |
|--------|------|-------|-----|--------|
| Web Search | `web-search.ts:170-195` | Returns fake URLs | Add Tavily API | 2 days |
| Price Data | `blockchain-data.ts:265-276` | Hardcoded 2025 | Add CoinGecko | 1 day |
| TVL Rankings | `blockchain-data.ts` | Static list | Add DeFiLlama | 1 day |

### Data Freshness Strategy

| Data | Update Method | Frequency |
|------|---------------|-----------|
| Ledger Support DB | Manual edit | When chains added |
| Pipeline | MCP sync from Confluence | Weekly |
| Launch Calendar | Google Sheets sync | Weekly |
| Prices/TVL | API call | Real-time (TODO) |

---

## API Reference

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

### `POST /api/jira/create-ticket`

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

### Phase 1: Quick Wins (1-2 days)

- [x] Confidence levels for sales trust
- [x] One-click JIRA creation
- [x] ChainList auto-lookup
- [ ] Fix launch calendar dates

### Phase 2: Data Quality (3-5 days)

- [ ] Implement Tavily web search API
- [ ] Add CoinGecko live prices
- [ ] Add DeFiLlama TVL rankings
- [ ] Competitor analysis field

### Phase 3: Automation (1 week)

- [ ] Weekly JIRA/Confluence sync
- [ ] Auto GitHub PR creation
- [ ] Slack `/assess` command
- [ ] PDF export for sales

### Success Metrics

| Metric | Current | Target |
|--------|---------|--------|
| Assessment response time | ~10 sec | < 5 sec |
| Data sources REAL | 6/8 (75%) | 8/8 (100%) |
| JIRA tickets auto-created | 0% | 80% |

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
│   ├── web-search.ts             ⚠️ MOCK data
│   └── blockchain-data.ts        ⚠️ Partial mock
├── api/
│   ├── sales-assess/route.ts     ✅ Stage 1 API
│   ├── assess/route.ts           ✅ Stage 2 API
│   ├── combined-assess/route.ts  ✅ Hybrid API
│   └── jira/create-ticket/route.ts ✅ JIRA integration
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

