# Data Sources, Correctness & Refresh

**Last updated:** 2026-02-10

This doc answers: **Is all data correctly fetched?** **How often to re-fetch Confluence?** **Can we get live data from the API and MCP?**

---

## 1. Is all the data correctly fetched?

Yes. The app uses the right sources at the right time. Nothing is “fetched” in the sense of a background sync job—data is either **static files** (read at request time) or **live API calls** (when configured).

### Supported chains

| What | Where | How it’s “fetched” |
|-----|--------|---------------------|
| **Ledger support list** (supported chains, device app, feature-flagged) | `app/lib/ledger-support.ts` | **Static.** Read from the file on every assessment. Not fetched from an API. Update the file and redeploy (or restart dev) to change. |
| **Count shown in UI** (“Chains in DB”) | `LEDGER_STATS.totalChains` | Derived from `ledger-support.ts` at build/load. |

So the “database of supported chains” is this file. It is **correct** as long as you keep it in sync with internal Ledger docs.

### Assessments (Stage 1 & Stage 2)

| Stage | Data used | Fetched? |
|-------|-----------|----------|
| **Stage 1 (sales-assess)** | `ledger-support.ts` → `integration-pipeline.ts` → `integration-database.ts` → rule-based patterns | **No.** All read in-process from the same static files. Each request uses the current content of those files. |
| **Stage 2 (assess)** | Same + OpenAI (and optional web search, questionnaire upload) | Same static data + live OpenAI (and optional external APIs). |

So **all assessment data** (supported chains, pipeline, history, rules) is “correctly fetched” in the sense that the APIs read from the intended sources. There is no separate “fetch” step; it’s all in-process reads.

### Pipeline & “awaiting technical assessment”

| What | Where | Live? |
|------|--------|--------|
| **Pipeline** (WIP, Tech Assessment, Parking Lot, Completed) | `app/lib/integration-pipeline.ts` | **No.** Static. Manually synced from Confluence. |
| **“Awaiting assessment” list in UI** | `GET /api/pipeline/awaiting-assessment` | **Merged:** static pipeline (Confluence) **+** live Jira tech-assessment issues when `JIRA_*` env is set. |

So pipeline data is only as fresh as the last edit to `integration-pipeline.ts`. The “awaiting assessment” view can be fresher for Jira-sourced items when Jira is configured.

**Canonical pipeline source (most important candidate list):** [Confluence BI database](https://ledgerhq.atlassian.net/wiki/spaces/BI/database/6144852417) — retrieve manually via **MCP** when syncing. This is the single source of truth; update `integration-pipeline.ts` from here.

---

## 2. How often do I need to re-fetch Confluence?

**Confluence is not fetched by the app.** The app has no Confluence API integration for the roadmap/database. So “re-fetch” means: **you** update the app’s data from Confluence.

- **What to update:** `app/lib/integration-pipeline.ts` (and `PIPELINE_LAST_UPDATED` at the top of that file).
- **Where to get the list:** **[BI database — pipeline candidates](https://ledgerhq.atlassian.net/wiki/spaces/BI/database/6144852417)** (primary source). Retrieve via **MCP** when syncing; this is the most important candidate pipeline list. Alternatively: [2026 Device apps roadmap](https://ledgerhq.atlassian.net/wiki/spaces/NA/pages/6597148708) (NA space).
- **How often:** When the pipeline meaningfully changes—e.g. **at least weekly**, or before important reviews. Manual only.

If you later add a Confluence API or export-based sync, you could run it on a schedule (e.g. weekly); today it’s manual only.

### Recommended cadence (sync checklist)

| Task | Cadence | How |
|------|---------|-----|
| **Pipeline (Confluence)** | At least weekly | **Primary source:** [BI database 6144852417](https://ledgerhq.atlassian.net/wiki/spaces/BI/database/6144852417). Retrieve via **MCP**, then update `integration-pipeline.ts` and `PIPELINE_LAST_UPDATED`. |
| Jira tech-assessment report | Optional weekly | Run `npm run sync:jira` to get a fresh report (see [Weekly sync](#weekly-sync) below). |

---

## 3. Can you get live data from both the API and MCP?

### Jira API — **yes (live)**

When `JIRA_URL`, `JIRA_EMAIL`, and `JIRA_API_TOKEN` are set:

- The app calls the **Jira REST API** (see `app/lib/jira-client.ts`).
- Used for: tech-assessment issues, board data, single issue fetch, search, create ticket.
- So **live Jira data** is available; no MCP is required for that.

### Confluence API — **no (not in this app)**

- The Confluence roadmap/database is **not** read via API in this app.
- Docs note that the Confluence database view is not directly available via the Confluence REST API (e.g. database ID returns 404). So we don’t have “live Confluence” in the app today.

### MCP — **not used by the app at runtime**

- **MCP** (e.g. Atlassian MCP server) is configured for **Cursor/IDE**: it lets the AI in the editor read Jira/Confluence during development.
- The **app itself** does not call MCP. It uses:
  - **Static files** for pipeline, supported chains, history.
  - **Jira REST API** for live Jira when configured.
- So you do **not** get “live data from MCP” in the running app. If you want to use MCP to *sync* data (e.g. pull from Jira/Confluence and then update `integration-pipeline.ts`), that would be a **separate script or tool** that you run (e.g. locally or in CI), which then updates the repo; the app would still read the updated static files.

### Summary

| Source | Live in app? | How |
|--------|----------------|-----|
| **Jira** | Yes | REST API when `JIRA_*` set |
| **Confluence** | No | Manual copy into `integration-pipeline.ts` |
| **MCP** | No | Used in Cursor, not by the app at runtime |

---

## 4. Quick reference

| Data | File / API | Update method |
|------|------------|----------------|
| Supported chains | `ledger-support.ts` | Edit file from internal docs |
| Pipeline (roadmap) | `integration-pipeline.ts` | Manual sync from Confluence (recommend at least weekly) |
| Integration history | `integration-database.ts` | Edit when new integrations complete |
| Launch calendar | `launch-calendar.ts` | Edit from internal calendar |
| Tech assessment list in UI | Pipeline + Jira API | Pipeline = manual; Jira = live when configured |

For more on Jira/Confluence and the pipeline, see `docs/LATEST_DATA_SYNC.md` and `docs/BUILD_PLAN.md` §1.

---

## 5. Weekly sync

1. **Pipeline (Confluence):** Manual re-sync at least weekly. Update `app/lib/integration-pipeline.ts` (and `PIPELINE_LAST_UPDATED`) from the Confluence roadmap page.
2. **Jira:** Run `npm run sync:jira` (or `npx tsx scripts/sync-jira-data.ts`) weekly to get a fresh tech-assessment report. The script fetches live issues from Jira and prints a report; it does not modify the pipeline. See [scripts/sync-jira-data.ts](../scripts/sync-jira-data.ts).
