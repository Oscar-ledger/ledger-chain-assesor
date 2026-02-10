/**
 * JIRA FETCH API ENDPOINT
 * 
 * GET /api/jira/fetch?issueKey=LIVE-24819
 * GET /api/jira/fetch?search=TECH ASSESSMENT
 * GET /api/jira/fetch?project=LIVE&status=Done
 * 
 * Fetches JIRA issues using the REST API
 */

import { NextRequest, NextResponse } from 'next/server';

interface JiraConfig {
  url: string;
  email: string;
  apiToken: string;
}

function getJiraConfig(): JiraConfig | null {
  const url = process.env.JIRA_URL;
  const email = process.env.JIRA_EMAIL;
  const apiToken = process.env.JIRA_API_TOKEN;

  if (!url || !email || !apiToken) {
    return null;
  }

  return { url, email, apiToken };
}

function getAuthHeader(config: JiraConfig): string {
  return `Basic ${Buffer.from(`${config.email}:${config.apiToken}`).toString('base64')}`;
}

/**
 * Fetch a single JIRA issue by key
 */
async function fetchIssue(config: JiraConfig, issueKey: string) {
  const response = await fetch(
    `${config.url}/rest/api/3/issue/${issueKey}?expand=renderedFields`,
    {
      headers: {
        'Accept': 'application/json',
        'Authorization': getAuthHeader(config),
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`JIRA API error: ${response.status} - ${errorText}`);
  }

  return response.json();
}

/**
 * Search JIRA issues using JQL
 */
async function searchIssues(config: JiraConfig, jql: string, maxResults: number = 50) {
  const response = await fetch(
    `${config.url}/rest/api/3/search?jql=${encodeURIComponent(jql)}&maxResults=${maxResults}&expand=renderedFields`,
    {
      headers: {
        'Accept': 'application/json',
        'Authorization': getAuthHeader(config),
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`JIRA API error: ${response.status} - ${errorText}`);
  }

  return response.json();
}

/**
 * GET /api/jira/fetch
 * 
 * Query parameters:
 * - issueKey: Fetch specific issue (e.g., LIVE-24819)
 * - search: Search term for summary/description
 * - jql: Raw JQL query
 * - project: Project key (e.g., LIVE)
 * - status: Filter by status
 * - assignee: Filter by assignee email
 * - maxResults: Max number of results (default: 50)
 */
export async function GET(request: NextRequest) {
  try {
    const config = getJiraConfig();
    
    if (!config) {
      return NextResponse.json(
        { 
          error: 'JIRA not configured',
          message: 'Please set JIRA_URL, JIRA_EMAIL, and JIRA_API_TOKEN environment variables'
        },
        { status: 503 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const issueKey = searchParams.get('issueKey');
    const search = searchParams.get('search');
    const jql = searchParams.get('jql');
    const project = searchParams.get('project') || 'LIVE';
    const status = searchParams.get('status');
    const assignee = searchParams.get('assignee');
    const maxResults = parseInt(searchParams.get('maxResults') || '50');

    // Fetch single issue
    if (issueKey) {
      const issue = await fetchIssue(config, issueKey);
      return NextResponse.json({
        success: true,
        issue,
      });
    }

    // Build JQL query
    let query = jql;
    
    if (!query) {
      const conditions: string[] = [];
      
      if (project) {
        conditions.push(`project = ${project}`);
      }
      
      if (search) {
        conditions.push(`summary ~ "${search}" OR description ~ "${search}"`);
      }
      
      if (status) {
        conditions.push(`status = "${status}"`);
      }
      
      if (assignee) {
        conditions.push(`assignee = "${assignee}"`);
      }
      
      // Default: fetch tech assessment issues if no specific query
      if (conditions.length === 0) {
        conditions.push(`project = ${project} AND summary ~ "TECH ASSESSMENT"`);
      }
      
      query = conditions.join(' ORDER BY updated DESC');
    }

    // Search issues
    const results = await searchIssues(config, query, maxResults);
    
    return NextResponse.json({
      success: true,
      query,
      total: results.total,
      issues: results.issues,
    });
  } catch (error) {
    console.error('JIRA fetch error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch JIRA data', message: errorMessage },
      { status: 500 }
    );
  }
}
