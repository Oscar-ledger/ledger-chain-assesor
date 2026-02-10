# Integration Complexity Rules & APIs – Living Document

**Last updated:** 2026-02-10  
**Purpose:** Single place for developers to review how integration complexity is assessed, which rules apply, which APIs are used, and how to enrich with firmware sign-off and blockchain documentation.

---

## 1. Where do we keep the rules for integration complexity?

**Rules live in code** (no separate “living document” today). The main places:

| What | File | Description |
|------|------|-------------|
| **Complexity rules (pattern → tier)** | [app/lib/rule-based-assessment.ts](app/lib/rule-based-assessment.ts) | `COMPLEXITY_RULES`: array of `ChainPattern` (patterns, complexity LOW/MEDIUM/HIGH, baseWeeks, reasoning). First match wins. Used by Stage 1 (sales-assess) and as input to Stage 2 (assess). |
| **Pipeline tier (STANDARD / ADVANCED / COMPLEX)** | [app/lib/integration-pipeline.ts](app/lib/integration-pipeline.ts) | Per-chain `tier`, `tShirtSize`, `deviceAppStatus`. Overrides rule-based when chain is in pipeline. |
| **Tech assessment form (questions)** | [app/lib/tech-assessment-form.ts](app/lib/tech-assessment-form.ts) | Confluence-synced form schema (chain type, elliptic curve, SDK, etc.). Used by UI and can be passed to AI. |
| **Historical lessons / blockers** | [app/lib/integration-database.ts](app/lib/integration-database.ts) | Past integrations; used by [app/lib/enhanced-prompts.ts](app/lib/enhanced-prompts.ts) to inject context into AI. |
| **Ledger reference repos** | [app/config/reference-repos.ts](app/config/reference-repos.ts) | Ledger app links (e.g. app-bitcoin-new); injected into AI prompt. |

**This file** is the **living document** for “how integration works”: it points to the above and should be updated when rules or flow change. Developers can review it and the linked files.

**Recommendation:** Keep rules in code for execution; use this doc (and optional `docs/RULES_SUMMARY.md` generated from code) as the human-readable, reviewable summary. When you add firmware/sign-off or new rule dimensions, document them here and in the code comments.

---

## 2. Enriching analysis: firmware aspect and engineering sign-off

**Current state:** Firmware/sign-off is **implemented**.

**Implemented:** Rule-based (Stage 1): `firmwareRelevance` and `requiresFirmwareSignOff` in [rule-based-assessment.ts](app/lib/rule-based-assessment.ts); AI prompts and assess route include firmware/sign-off and JSON fields; tech form has "Firmware & Engineering Sign-off" section; Stage 1 UI shows firmware line in [assessment-result-card.tsx](app/components/assessment-result-card.tsx). **Policy:** Engineering sign-off required for device app and security-sensitive integrations before production.

---

## 3. Input: blockchain documentation (docs from the specific blockchain)

**Current state – where blockchain docs are used:**

| Source | Where | How |
|--------|--------|-----|
| **Web search** | [app/lib/web-search.ts](app/lib/web-search.ts) | `searchChainInfo(chainName)` runs queries like “{chain} blockchain technical documentation SDK”. Results fill `ChainWebData` (including `documentation`, `github`, etc.). Used by **combined-assess** when `includeWebSearch: true`. |
| **Combined assess API** | [app/api/combined-assess/route.ts](app/api/combined-assess/route.ts) | Stage 2: optional web search → `formatWebDataForPrompt(webData)` injects summary + docs links into context; optional AI uses that context. |
| **Assess API** | [app/api/assess/route.ts](app/api/assess/route.ts) | No direct fetch of chain docs. Accepts **uploaded/pasted** content: `rawQuestionnaireData` (e.g. from PDF upload or tech questionnaire). That text is appended to the user prompt as “UPLOADED TECHNICAL ASSESSMENT QUESTIONNAIRE”. |
| **Document search** | [app/lib/document-search.ts](app/lib/document-search.ts), [app/api/documents/search/route.ts](app/api/documents/search/route.ts) | Search GitHub + URLs for “{chain} blockchain documentation”; AI picks relevant docs. Used by document-search UI. |
| **Sales-assess** | [app/api/sales-assess/route.ts](app/api/sales-assess/route.ts) | **No** blockchain doc input; only ledger-support, integration-database, integration-pipeline, rule-based patterns. |

So: **blockchain documentation** today is used as input via (1) **web search** (combined-assess), (2) **uploaded questionnaire / pasted text** (assess), and (3) **document search** (doc search UI). It is **not** automatically fetched from a chain’s official docs URL in the main assess flow; web search and upload are the main inputs.

**To make “input = blockchain documentation” stronger:**  
- Add an optional “chain docs URL” (or list) to the assess/combined-assess request; fetch and include that content (or a summary) in the prompt.  
- Or document that “blockchain documentation” = paste/upload in assess + web search in combined-assess, and add a short “Preferred input: official docs from the specific blockchain” note in the UI and in this doc.

---

## 4. Where are the APIs used currently?

**Internal app APIs (this tool):**

| API | Used by (components / callers) | Purpose |
|-----|--------------------------------|---------|
| `POST /api/sales-assess` | minimal-dashboard, pipeline-dashboard, sales-opportunities, ledger-dashboard | Stage 1 rule-based assessment |
| `POST /api/assess` | assessment form / Stage 2 flow | AI assessment with enhanced prompt + optional questionnaire |
| `POST /api/combined-assess` | (available; can be wired from UI) | Rule-based + optional web search + optional AI |
| `GET /api/pipeline/awaiting-assessment` | minimal-dashboard | Merged Confluence pipeline + Jira tech-assessment list |
| `GET /api/jira/tech-assessments` | (Jira integration) | Live tech-assessment issues from Jira |
| `GET /api/jira/board` | (Jira integration) | Board view (New, Tech Assessment, etc.) |
| `GET /api/jira/fetch`, `GET /api/jira/issue/[key]`, `GET /api/jira/search` | (Jira integration) | Fetch/search Jira issues |
| `POST /api/jira/create-ticket` | assessment-result-card, sales-view | Create Jira ticket from assessment |
| `POST /api/assess/upload-questionnaire` | (upload flow) | PDF text extraction → use as `rawQuestionnaireData` in assess |
| `GET /api/documents/search` | document-search component | Search for chain documentation |
| `POST /api/documents/upload` | document-search component | Upload docs |
| `GET /api/feedback` | feedback-form | Submit feedback |
| `GET /api/github-analyze` | (developer tools) | GitHub analysis |
| `GET /api/assess/debug` | developer-view | Debug assessment |

**External APIs used by the app:**

| API / service | File(s) | Purpose |
|---------------|---------|---------|
| **Jira REST API** | [app/lib/jira-client.ts](app/lib/jira-client.ts), [app/api/jira/fetch/route.ts](app/api/jira/fetch/route.ts), [app/api/jira/tech-assessments/route.ts](app/api/jira/tech-assessments/route.ts) | Issues, search, board, create ticket |
| **Serper (Google Search)** | [app/lib/web-search.ts](app/lib/web-search.ts) | Web search for chain info/docs when `SERPER_API_KEY` set |
| **ChainList** | [app/lib/chainlist-lookup.ts](app/lib/chainlist-lookup.ts), [app/lib/chainlist-api.ts](app/lib/chainlist-api.ts) | Chain metadata (chainId, etc.) |
| **DeFiLlama** | [app/lib/defilama-api.ts](app/lib/defilama-api.ts) | TVL, protocols |
| **Blockchain RPC** | [app/lib/blockchain-data.ts](app/lib/blockchain-data.ts) | RPC calls for chain data |
| **GitHub** | [app/lib/github-analyzer.ts](app/lib/github-integration.ts) | Repo/PR analysis |
| **OpenAI / Gemini** | [app/lib/openai.ts](app/lib/ai-provider.ts) | AI assessment |

---

## 5. Richer chain profiles

**All blockchains can have a richer profile:** phase, active users, market cap, chain family (EVM / Cosmos / Alt L1 / Move / etc.), smart contract language, history, and documentation links.

| What | Where | Description |
|------|--------|-------------|
| **Chain profile type and data** | [app/lib/chain-profiles.ts](../app/lib/chain-profiles.ts) | `ChainProfile` interface: `phase`, `activeUsers`, `marketCap`, `tvl`, `chainFamily`, `smartContractLanguage`, `history`, `documentation[]`, `ticker`, `explorerUrl`, `github`. `CHAIN_PROFILES` is a keyed map; `getChainProfile(chainName)` returns the profile for a chain (or null). |
| **Profile API** | `GET /api/chain/profile?chainName=Monad` | Returns profile + pipeline snippet + ledger snippet for that chain. Used by Integration Roadmap detail modal. |
| **Where shown** | [app/components/integration-roadmap.tsx](../app/components/integration-roadmap.tsx) | Clicking a chain in the roadmap fetches the profile and shows phase, chain family, market/TVL, active users, smart contract language, history, and documentation links in the detail modal. |

**Adding or updating profiles:** Edit `CHAIN_PROFILES` in [app/lib/chain-profiles.ts](../app/lib/chain-profiles.ts). Keys are normalized (lowercase, trimmed). You can populate from Confluence, ChainList, DeFiLlama, or manual research. Over time, add every pipeline and ledger-supported chain so all have a rich profile.

**Chain family values:** `EVM`, `EVM L2`, `Cosmos`, `Alt L1`, `Move`, `Substrate`, `Bitcoin-like`, `Solana VM`, `ZK / Cairo`, `Other`.

---

## 6. Summary

- **Rules:** In [app/lib/rule-based-assessment.ts](app/lib/rule-based-assessment.ts) (`COMPLEXITY_RULES`) and pipeline/tier in [app/lib/integration-pipeline.ts](app/lib/integration-pipeline.ts). This doc is the **living document** for how integration and rules work; update it when you add firmware/sign-off or change flow.
- **Firmware / engineering sign-off:** Not yet in rules or prompts; add via rule-based types + prompts + tech form + this doc.
- **Blockchain documentation as input:** Used via web search (combined-assess), uploaded/pasted questionnaire (assess), and document search; not yet “official chain docs URL” as first-class input.
- **APIs:** Listed in §4 (internal routes and external services).
- **Richer chain profiles:** [app/lib/chain-profiles.ts](../app/lib/chain-profiles.ts) and `GET /api/chain/profile`; add entries so every blockchain has phase, market cap, chain family, smart contract language, history, and documentation.

For a **developer review**, start with this file and the linked sources: `rule-based-assessment.ts`, `integration-pipeline.ts`, `chain-profiles.ts`, `enhanced-prompts.ts`, `tech-assessment-form.ts`, and the API routes above.
