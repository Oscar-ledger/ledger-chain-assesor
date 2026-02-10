/**
 * GET /api/pipeline/awaiting-assessment
 *
 * Returns chains "awaiting technical assessment" from:
 * 1. Confluence pipeline (static, integration-pipeline.ts)
 * 2. Jira (live, when JIRA_* env is set)
 *
 * Enables UI to show a merged view with Confluence vs Jira source labels.
 */

import { NextResponse } from 'next/server';
import { getCandidatesByStatus } from '@/app/lib/integration-pipeline';
import {
  getTechAssessmentIssues,
  extractChainName,
  isJiraConfigured,
} from '@/app/lib/jira-client';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export interface AwaitingAssessmentItem {
  chainName: string;
  source: 'pipeline' | 'jira';
  jiraTicket?: string;
  tier?: string;
  tShirtSize?: string;
  summary?: string;
}

export async function GET() {
  try {
    const fromPipeline = getCandidatesByStatus('TECH_ASSESSMENT');
    const pipelineItems: AwaitingAssessmentItem[] = fromPipeline.map((c) => ({
      chainName: c.chainName,
      source: 'pipeline',
      jiraTicket: c.jiraTicket,
      tier: c.tier,
      tShirtSize: c.tShirtSize,
    }));

    let jiraItems: AwaitingAssessmentItem[] = [];
    let jiraConfigured = false;

    if (isJiraConfigured()) {
      try {
        jiraConfigured = true;
        const issues = await getTechAssessmentIssues();
        const pipelineNames = new Set(
          pipelineItems.map((i) => i.chainName.toLowerCase().trim())
        );
        for (const issue of issues) {
          const chainName = extractChainName(issue);
          const key = issue.key;
          const summary = issue.fields?.summary ?? '';
          if (chainName && !pipelineNames.has(chainName.toLowerCase().trim())) {
            jiraItems.push({
              chainName,
              source: 'jira',
              jiraTicket: key,
              summary,
            });
            pipelineNames.add(chainName.toLowerCase().trim());
          }
        }
      } catch (e) {
        console.error('[awaiting-assessment] Jira fetch failed:', e);
      }
    }

    const merged: AwaitingAssessmentItem[] = [
      ...pipelineItems,
      ...jiraItems,
    ];

    return NextResponse.json({
      pipeline: pipelineItems,
      jira: jiraItems,
      merged,
      jiraConfigured,
    });
  } catch (e) {
    console.error('[awaiting-assessment] Error:', e);
    return NextResponse.json(
      {
        pipeline: [],
        jira: [],
        merged: [],
        jiraConfigured: false,
        error: e instanceof Error ? e.message : 'Failed to load awaiting assessment',
      },
      { status: 500 }
    );
  }
}
