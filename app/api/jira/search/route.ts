import { NextRequest, NextResponse } from 'next/server';
import { searchJiraIssues, isJiraConfigured } from '@/app/lib/jira-client';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * GET /api/jira/search?jql=...&fields=...&maxResults=...
 * 
 * Search JIRA issues using JQL
 */
export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams;
    const jql = searchParams.get('jql');
    const fields = searchParams.get('fields')?.split(',') || undefined;
    const maxResults = parseInt(searchParams.get('maxResults') || '100');
    const startAt = parseInt(searchParams.get('startAt') || '0');

    if (!jql) {
      return NextResponse.json(
        { error: 'Missing required parameter: jql' },
        { status: 400 }
      );
    }

    const result = await searchJiraIssues(jql, fields, maxResults, startAt);

    return NextResponse.json(result);
  } catch (error) {
    console.error('JIRA search error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to search JIRA issues', message: errorMessage },
      { status: 500 }
    );
  }
}
