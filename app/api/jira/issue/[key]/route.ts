import { NextRequest, NextResponse } from 'next/server';
import { fetchJiraIssue, isJiraConfigured } from '@/app/lib/jira-client';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * GET /api/jira/issue/[key]
 * 
 * Fetch a single JIRA issue by key
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    if (!isJiraConfigured()) {
      return NextResponse.json(
        { 
          error: 'JIRA not configured',
          message: 'Please set JIRA_EMAIL and JIRA_API_TOKEN environment variables'
        },
        { status: 503 }
      );
    }

    const { key: issueKey } = await params;
    if (!issueKey) {
      return NextResponse.json(
        { error: 'Missing issue key' },
        { status: 400 }
      );
    }

    const issue = await fetchJiraIssue(issueKey);

    return NextResponse.json(issue);
  } catch (error) {
    console.error('JIRA fetch error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch JIRA issue', message: errorMessage },
      { status: 500 }
    );
  }
}
