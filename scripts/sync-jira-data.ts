/**
 * SYNC JIRA DATA SCRIPT
 *
 * Fetches latest Jira tech-assessment issues and prints a report.
 * Run with: npm run sync:jira  or  npx tsx scripts/sync-jira-data.ts
 *
 * Requires: JIRA_URL, JIRA_EMAIL, JIRA_API_TOKEN in .env.local (loaded automatically).
 * Does not modify integration-pipeline.ts; report only.
 */

import path from 'path';
import fs from 'fs';
import { config } from 'dotenv';
import {
  getTechAssessmentIssues,
  extractChainName,
  isJiraConfigured,
  type JiraIssue,
} from '../app/lib/jira-client';
import { PIPELINE_LAST_UPDATED } from '../app/lib/integration-pipeline';

config({ path: path.resolve(process.cwd(), '.env.local') });

interface ReportRow {
  key: string;
  summary: string;
  status: string;
  assignee: string;
  chainName: string;
}

function formatReport(issues: JiraIssue[]): ReportRow[] {
  return issues.map((issue) => ({
    key: issue.key,
    summary: issue.fields.summary,
    status: issue.fields.status?.name ?? '—',
    assignee: issue.fields.assignee?.displayName ?? '—',
    chainName: extractChainName(issue),
  }));
}

function printReport(rows: ReportRow[]) {
  console.log('\n--- Jira tech-assessment issues ---\n');
  if (rows.length === 0) {
    console.log('No tech-assessment issues found.\n');
    return;
  }
  const maxKey = Math.max(12, ...rows.map((r) => r.key.length));
  const maxStatus = Math.max(6, ...rows.map((r) => r.status.length));
  const maxChain = Math.max(10, ...rows.map((r) => r.chainName.length));
  const header = [
    'Key'.padEnd(maxKey),
    'Status'.padEnd(maxStatus),
    'Chain'.padEnd(maxChain),
    'Assignee',
    'Summary',
  ].join('  ');
  console.log(header);
  console.log('-'.repeat(header.length));
  for (const r of rows) {
    console.log(
      [
        r.key.padEnd(maxKey),
        r.status.padEnd(maxStatus),
        r.chainName.padEnd(maxChain),
        r.assignee,
        r.summary.length > 60 ? r.summary.slice(0, 57) + '...' : r.summary,
      ].join('  ')
    );
  }
  console.log('\n');
}

async function syncPipelineData(): Promise<void> {
  if (!isJiraConfigured()) {
    console.error(
      'Jira not configured. Set JIRA_URL, JIRA_EMAIL, and JIRA_API_TOKEN in .env.local.'
    );
    process.exit(1);
  }

  console.log('Fetching tech assessment issues from Jira...');
  const issues = await getTechAssessmentIssues();
  const rows = formatReport(issues);

  console.log(`Found ${issues.length} tech-assessment issue(s).`);
  printReport(rows);

  const reportPath = path.join(process.cwd(), 'scripts', '.sync-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ syncedAt: new Date().toISOString(), issues: rows }, null, 2));
  console.log(`Report written to ${reportPath}`);

  console.log(
    `Confluence: pipeline is manual. Last pipeline update in app: ${PIPELINE_LAST_UPDATED}. Recommend re-sync from Confluence at least weekly (see docs/DATA_SOURCES_AND_REFRESH.md).`
  );
}

if (process.argv[1]?.includes('sync-jira-data')) {
  syncPipelineData().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

export { syncPipelineData, formatReport };
