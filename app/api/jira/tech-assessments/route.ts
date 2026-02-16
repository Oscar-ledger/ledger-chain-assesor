/**
 * JIRA TECH ASSESSMENTS API ENDPOINT
 * 
 * GET /api/jira/tech-assessments
 * 
 * Fetches all tech assessment issues and maps them to pipeline format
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
 * Extract chain name from JIRA summary
 */
function extractChainName(summary: string): string {
  const patterns = [
    /\[TECH ASSESSMENT\]-?(.+)/i,
    /\[TECH ASSESSMENT\]\s+(.+)/i,
    /TECH ASSESSMENT[:\-]\s*(.+)/i,
  ];
  
  for (const pattern of patterns) {
    const match = summary.match(pattern);
    if (match) {
      return match[1].trim();
    }
  }
  
  return summary.replace(/\[TECH ASSESSMENT\]/gi, '').trim();
}

/**
 * Map JIRA status to pipeline status
 */
function mapStatus(jiraStatus: string): 'TECH_ASSESSMENT' | 'WIP' | 'COMPLETED' | 'CANCELLED' {
  const status = jiraStatus.toLowerCase();
  
  if (status.includes('done') || status.includes('resolved') || status.includes('closed')) {
    return 'COMPLETED';
  }
  
  if (status.includes('in progress') || status.includes('wip')) {
    return 'WIP';
  }
  
  if (status.includes('cancelled') || status.includes('rejected')) {
    return 'CANCELLED';
  }
  
  return 'TECH_ASSESSMENT';
}

/**
 * GET /api/jira/tech-assessments
 * 
 * Returns all tech assessment issues formatted for pipeline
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
    const project = searchParams.get('project') || 'LIVE';
    const maxResults = parseInt(searchParams.get('maxResults') || '100');

    // Search for tech assessment issues
    const jql = `project = ${project} AND summary ~ "TECH ASSESSMENT" ORDER BY updated DESC`;
    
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

    const results = await response.json();
    
    // Map to pipeline format
    const assessments = results.issues.map((issue: any) => {
      const chainName = extractChainName(issue.fields.summary);
      const status = mapStatus(issue.fields.status.name);
      
      return {
        chainName,
        jiraTicket: issue.key,
        status,
        jiraStatus: issue.fields.status.name,
        priority: issue.fields.priority?.name || 'Medium',
        assignee: issue.fields.assignee ? {
          name: issue.fields.assignee.displayName,
          email: issue.fields.assignee.emailAddress,
        } : null,
        summary: issue.fields.summary,
        description: issue.fields.description,
        created: issue.fields.created,
        updated: issue.fields.updated,
        url: `${config.url}/browse/${issue.key}`,
      };
    });

    return NextResponse.json({
      success: true,
      total: results.total,
      assessments,
    });
  } catch (error) {
    console.error('JIRA tech assessments fetch error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch tech assessments', message: errorMessage },
      { status: 500 }
    );
  }
}
