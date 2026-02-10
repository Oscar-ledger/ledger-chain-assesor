# Build Plan – Ledger Integration Assessment Tool

**Last updated:** 2026-02-10

This plan covers: pipeline data sources, price updates, web search, API reference, complexity reasoning, data corrections, and PDF/Ledger repo features.

---

## 1. “Awaiting technical assessment” – Confluence vs Jira

**Current behavior**

- **Pipeline (Confluence):** The list of chains (e.g. “awaiting technical assessment”) is **manually synced** from the Confluence roadmap into `app/lib/integration-pipeline.ts` (`INTEGRATION_PIPELINE`). The source page is: [2026 - Device apps Product roadmap](https://ledgerhq.atlassian.net/wiki/spaces/NA/pages/6597148708).
- **Jira:** When `JIRA_URL`, `JIRA_EMAIL`, and `JIRA_API_TOKEN` are set:
  - `GET /api/jira/board` returns a board-style view (New, Tech Assessment, Solution, Negotiation, Engaged, Won by Sales).
  - `GET /api/jira/tech-assessments` returns issues matching “TECH ASSESSMENT” in summary.

So: **“Awaiting technical assessment” is not live-fetched from Confluence.** It comes from the static pipeline. Jira can be used to get **live** “Tech Assessment” issues in parallel.

**Recommended**

- **Option A (quick):** Keep manual sync; document the Confluence source and sync cadence (e.g. weekly) in `integration-pipeline.ts` and in this doc.
- **Option B (better):** Add a dashboard mode that **merges**:
  - Static pipeline `TECH_ASSESSMENT` list from Confluence, and  
  - Live Jira “Tech Assessment” issues (from `getTechAssessmentIssues()` / `getBlockchainOpportunitiesBoard()`), with clear labels for “From Confluence” vs “From Jira”.

**Tasks**

- [x] Document in README/INTERNAL: “Chains awaiting technical assessment = Confluence pipeline (manual sync) + optional Jira tech assessment issues”.
- [x] (Optional) Add UI that fetches Jira tech assessment issues and merges with pipeline when Jira is configured.

---

## 2. Update prices (February 2026)

**Current**

- **Pipeline costs:** `app/lib/integration-pipeline.ts` – `INTEGRATION_OBJECTIVES_2026.tShirtToCost` (XS: 5k, S: 15k, M: 30k, L: 50k, XL: 80k).
- **Rule-based cost:** `app/lib/rule-based-assessment.ts` – `weeklyEngCost = 5000`, engineers × weeks.

**Tasks**

- [x] Update `tShirtToCost` (and comment) to “Feb 2026” in `integration-pipeline.ts`.
- [x] (Optional) Add a small “last price update” date in config or INTERNAL.md and consider making cost constants configurable via env.

---

## 3. Enable real web search (Gemini or OpenAI + API keys)

**Current**

- `app/lib/web-search.ts`: `searchChainInfo()` returns **mock** data only (no real search).

**Options**

- **Option A – Serper (recommended, one key):** [Serper](https://serper.dev) (Google Search API). Set `SERPER_API_KEY`. One REST call per query; easy to wire into `searchChainInfo()`.
- **Option B – Gemini:** Use Gemini with [Google Search grounding](https://ai.google.dev/gemini-api/docs/grounding) (if available for your model/region). Uses existing `GEMINI_API_KEY`.
- **Option C – OpenAI:** No built-in web search. Use a separate search API (e.g. Serper, Tavily, or Bing) and pass results into the OpenAI prompt; keep `OPENAI_API_KEY` for the model only.

**Recommended**

- Implement **Serper** as the first real backend (single env var, simple). Document Gemini grounding and “OpenAI + external search” as alternatives.

**Tasks**

- [x] Add `SERPER_API_KEY` (optional) to env and to INTERNAL.md / BUILD.md.
- [x] In `web-search.ts`: if `SERPER_API_KEY` is set, call Serper API and map results into existing `WebSearchResult` / `ChainWebData`; otherwise keep mock.
- [ ] (Optional) Add a second provider (e.g. Tavily `TAVILY_API_KEY`) and a small provider selector (env or query param).
- [x] Document in BUILD_PLAN and README: “Web search: set SERPER_API_KEY for real search; you have 2 API keys (OpenAI + Gemini) for AI; web search can use a third key (Serper/Tavily).”

---

## 4. How API references work

**In this app**

- **“API Reference”** is the **documentation of this app’s HTTP APIs** (endpoints, request/response shapes). It lives in:
  - **INTERNAL.md** – “API Reference” section: `POST /api/sales-assess`, `POST /api/assess`, JIRA endpoints, etc.
  - **UI:** `app/components/how-it-works.tsx` – “API Reference” tab with examples (e.g. `POST /api/sales-assess`, `POST /api/assess`).

So: **API reference = docs for our own REST API**, not external chain SDK docs. External “API references” (e.g. chain RPC, SDKs) can be linked from tech assessment or from web search results (e.g. in `ChainWebData.documentation`).

**Tasks**

- [x] In README or INTERNAL, add one sentence: “API Reference in this repo = documentation of this tool’s REST endpoints (sales-assess, assess, Jira, etc.).”
- [x] (Optional) Add a “Chain/SDK references” section that links to Ledger and chain docs (e.g. [Ledger Bitcoin app](https://github.com/LedgerHQ/app-bitcoin-new)).

---

## 5. More reasoning behind complexity

**Current**

- **Stage 1 (rule-based):** `rule-based-assessment.ts` returns `whyThisComplexity: string[]` (starts with `matchedRule.reasoning`), plus `keyTechnicalFactors`, `nextSteps`, etc.
- **Stage 2 (AI):** `assess/route.ts` asks for `technicalReasoning` in the JSON output; this is the main “reasoning” field from the model.

**Ask:** More visible, structured reasoning for why a complexity level was chosen.

**Tasks**

- [x] **Rule-based:** Enrich `whyThisComplexity` (e.g. add 1–2 concrete bullets per tier: why this tier, which pattern matched, and one comparison to a similar past chain if available). Keep under the same field so the UI does not need to change.
- [x] **AI:** In `enhanced-prompts.ts`, add an explicit instruction: “Explain in 2–4 sentences why you chose this complexity level (LOW/MEDIUM/HIGH), referencing specific technical factors and, if possible, similar past integrations.”
- [x] **UI:** Ensure Stage 2 result shows `technicalReasoning` prominently (e.g. in `assessment-result-card.tsx` or results-display). If Stage 1 is shown, expand or always show `whyThisComplexity` (e.g. “Why this complexity” section).

---

## 6. Data updates (pipeline & status)

**Agreed facts**

- **MONAD:** Integrated (in app/CAL). → Treat as supported in sales path; pipeline can mark COMPLETED or remove from “awaiting” lists.
- **Berachain:** Under feature flag. → Keep in `ledger-support.ts` as `feature-flagged`; pipeline WIP with note “Under feature flag”.
- **ALEO:** Complex integration, currently being built. → Pipeline: COMPLEX, WIP, note “Complex integration in progress”.
- **Pipeline (from Confluence):** Pharos, Hemi, Fogo, Ronin, Ton?, Midnight.  
  - **TON:** Already in `ledger-support.ts` as supported (`Ton`). So TON is **integrated**; do not list as “awaiting” in pipeline; optional: pipeline entry as COMPLETED for visibility.
- **Tech assessment (current):** Theta, Keeta, Rialo, Moca Network.  
  - Theta, Keeta, Rialo already in pipeline as TECH_ASSESSMENT.  
  - Add **Moca Network** (or alias MocaVerse → Moca Network) in TECH_ASSESSMENT.

**Tasks**

- [x] **integration-pipeline.ts:**  
  - Monad: set `status: 'COMPLETED'`, `deviceAppStatus: 'Integrated (in app/CAL)'`, optional note “Day One support”.  
  - Berachain: add note “Under feature flag”.  
  - ALEO: add note “Complex integration currently being built (e.g. ZK, Pasta curves)”.  
  - TON: add as COMPLETED or remove from “pipeline candidates” (since already in ledger-support).  
  - Ensure Pharos, Hemi, Fogo, Ronin, Midnight are present with correct statuses.  
  - Tech assessment: add “Moca Network” (or map MocaVerse to Moca Network) in TECH_ASSESSMENT.
- [x] **integration-database.ts** (optional): Add/update MONAD as SUPPORTED if not already; ensure ALEO has a record reflecting “complex, in progress”.
- [x] **ledger-support.ts:** If Monad is now fully live (not just CAL), add `Monad` with appropriate category and `ledgerWallet: 'yes'` or `'feature-flagged'` per product.

---

## 7. PDF upload (Technical assessment questionnaire) & Ledger codebase

**Ask**

- Support **PDF upload** of the Technical assessment questionnaire.
- Optionally include **Ledger codebase/repository** (e.g. [LedgerHQ/app-bitcoin-new](https://github.com/LedgerHQ/app-bitcoin-new)) as context.

**Suggested approach**

- **PDF upload:**  
  - Add an upload endpoint (e.g. `POST /api/assess/upload-questionnaire`) that accepts a PDF, extracts text (e.g. pdf-parse or similar), and optionally stores or passes the text to the Stage 2 assess flow as extra context.  
  - Alternatively: upload to a known path and have the assess API accept a `questionnaireText` or `questionnaireAttachmentId` so the AI prompt includes “Technical assessment questionnaire (uploaded): …”.
- **Ledger repo:**  
  - Add a “Reference repos” section in config (e.g. `app/config/reference-repos.ts`) with links and short descriptions: e.g. `app-bitcoin-new` (Bitcoin app – PSBT, descriptors).  
  - In `enhanced-prompts.ts`, optionally append: “Relevant Ledger reference: Bitcoin app (architecture, security model) – [link]. Use for comparison only; do not assume chain X uses the same stack.”

**Tasks**

- [x] Add PDF upload endpoint and wire extracted text into Stage 2 prompt (or document as “Phase 2”).
- [x] Add `app/config/reference-repos.ts` (or similar) with Ledger repo links and inject “Ledger reference” into AI prompt when relevant (e.g. Bitcoin-like chains → app-bitcoin-new).
- [x] Document in BUILD_PLAN: “Technical assessment: support PDF questionnaire upload; optional Ledger repo references in prompts.”

---

## 8. Summary – implementation order

| Priority | Item | Owner | Status |
|----------|------|--------|--------|
| P0 | Pipeline data updates (Monad, Berachain, ALEO, TON, Pharos/Hemi/Fogo/Ronin/Midnight, Tech Assessment + Moca), prices Feb 2026 | Dev | Done |
| P0 | Document “awaiting technical assessment” = Confluence (manual) + Jira (optional live) | Dev | Done |
| P1 | Real web search (SERPER_API_KEY + fallback mock) | Dev | Done |
| P1 | More complexity reasoning (rule-based + AI prompt + UI) | Dev | Done |
| P2 | API reference one-liner (what “API Reference” means) | Dev | Done |
| P2 | Jira merge into “awaiting technical assessment” in UI | Dev | Done |
| P2 | PDF questionnaire upload + Ledger repo references | Dev | Done |

---

## 9. Unhandled runtime errors – next steps

If you see an **unhandled runtime error** in the app:

1. **Check the browser console** (F12 → Console) for the exact message and stack. Note which component or API route is mentioned.
2. **Check the terminal** where `npm run dev` is running for server-side errors (e.g. from `/api/pipeline/awaiting-assessment`, `/api/assess`, or PDF upload).
3. **Recent fixes applied:**
   - **Minimal dashboard:** `useEffect` for awaiting-assessment now uses a cancellation flag, checks `Array.isArray(data?.merged)`, and falls back to pipeline-only data on fetch failure. `stats.byStatus` is read via safe `byStatus` with defaults.
   - **API `/api/pipeline/awaiting-assessment`:** Full route wrapped in try/catch; on error returns 500 with `{ merged: [], jiraConfigured: false, error }` so the UI can still render.
4. **If the error persists:**
   - Temporarily disable Jira: remove or comment out `JIRA_*` in `.env.local` so `/api/pipeline/awaiting-assessment` does not call Jira.
   - If it’s on a page that uses PDF upload, ensure `pdf-parse` is installed (`npm install pdf-parse`) and the route runs in Node (not Edge).
   - Ensure Node version is compatible (e.g. pdf-parse v2 often expects Node 20+).
5. **Reporting:** Share the console error message, the URL or action that triggers it, and (if any) the server log line.

---

## 10. References

- Confluence roadmap: https://ledgerhq.atlassian.net/wiki/spaces/NA/pages/6597148708  
- Ledger Bitcoin app: https://github.com/LedgerHQ/app-bitcoin-new  
- Internal API reference: `INTERNAL.md` (API Reference section)  
- Pipeline source of truth: `app/lib/integration-pipeline.ts`  
- Ledger support list: `app/lib/ledger-support.ts`  
- Unhandled runtime / troubleshooting: §9 above

---

## 11. Automation (sync cadence and Jira script)

- **Confluence re-sync cadence:** Documented and visible in the Integration Roadmap UI (“Recommend re-sync from Confluence at least weekly”) and in [docs/DATA_SOURCES_AND_REFRESH.md](DATA_SOURCES_AND_REFRESH.md) (Recommended cadence / Sync checklist).
- **Jira sync script:** Implemented. Run `npm run sync:jira` (or `npx tsx scripts/sync-jira-data.ts`) to fetch live Jira tech-assessment issues and print a report; writes `scripts/.sync-report.json`. Does not modify `integration-pipeline.ts`. See [docs/DATA_SOURCES_AND_REFRESH.md](DATA_SOURCES_AND_REFRESH.md) § Weekly sync.
