/**
 * JIRA CLIENT
 * 
 * Comprehensive JIRA API client for fetching issues, boards, and data
 * Uses JIRA REST API v3 with API token authentication
 */

export interface JiraIssue {
  key: string;
  id: string;
  self: string;
  fields: {
    summary: string;
    description?: string;
    status: {
      id: string;
      name: string;
      statusCategory: {
        key: string;
        colorName: string;
      };
    };
    assignee?: {
      displayName: string;
      emailAddress: string;
      accountId: string;
    };
    priority: {
      id: string;
      name: string;
    };
    labels: string[];
    issuetype: {
      id: string;
      name: string;
    };
    project: {
      key: string;
      name: string;
    };
    created: string;
    updated: string;
    [key: string]: any; // For custom fields
  };
}

export interface JiraSearchResult {
  expand: string;
  startAt: number;
  maxResults: number;
  total: number;
  issues: JiraIssue[];
}

export interface BoardColumnData {
  columnName: string;
  issues: JiraIssue[];
  count: number;
}

/**
 * Get JIRA API configuration
 */
function getJiraConfig() {
  const jiraUrl = process.env.JIRA_URL || 'https://ledgerhq.atlassian.net';
  const jiraEmail = process.env.JIRA_EMAIL;
  const jiraApiToken = process.env.JIRA_API_TOKEN;

  if (!jiraEmail || !jiraApiToken) {
    throw new Error('JIRA not configured. Please set JIRA_EMAIL and JIRA_API_TOKEN environment variables.');
  }

  return { jiraUrl, jiraEmail, jiraApiToken };
}

/**
 * Create Basic Auth header for JIRA API
 */
function getAuthHeader(email: string, token: string): string {
  return `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;
}

/**
 * Fetch a single JIRA issue by key
 */
export async function fetchJiraIssue(issueKey: string): Promise<JiraIssue> {
  const { jiraUrl, jiraEmail, jiraApiToken } = getJiraConfig();
  
  const response = await fetch(`${jiraUrl}/rest/api/3/issue/${issueKey}`, {
    headers: {
      'Authorization': getAuthHeader(jiraEmail, jiraApiToken),
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`JIRA API error: ${response.status} - ${errorText}`);
  }

  return response.json();
}

/**
 * Search JIRA issues using JQL (Jira Query Language)
 */
export async function searchJiraIssues(
  jql: string,
  fields?: string[],
  maxResults: number = 100,
  startAt: number = 0
): Promise<JiraSearchResult> {
  const { jiraUrl, jiraEmail, jiraApiToken } = getJiraConfig();
  
  const params = new URLSearchParams({
    jql,
    startAt: startAt.toString(),
    maxResults: maxResults.toString(),
  });

  if (fields && fields.length > 0) {
    params.append('fields', fields.join(','));
  }

  const response = await fetch(`${jiraUrl}/rest/api/3/search?${params.toString()}`, {
    headers: {
      'Authorization': getAuthHeader(jiraEmail, jiraApiToken),
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`JIRA API error: ${response.status} - ${errorText}`);
  }

  return response.json();
}

/**
 * Get tech assessment issues
 */
export async function getTechAssessmentIssues(): Promise<JiraIssue[]> {
  const jql = 'project = LIVE AND summary ~ "TECH ASSESSMENT" ORDER BY updated DESC';
  const result = await searchJiraIssues(jql, undefined, 100);
  return result.issues;
}

/**
 * Get issues by status (for board columns)
 */
export async function getIssuesByStatus(statusName: string): Promise<JiraIssue[]> {
  const jql = `project = LIVE AND status = "${statusName}" ORDER BY priority DESC, updated DESC`;
  const result = await searchJiraIssues(jql, undefined, 100);
  return result.issues;
}

/**
 * Get blockchain opportunities board data
 * Maps to the Confluence database columns
 */
export async function getBlockchainOpportunitiesBoard(): Promise<{
  new: BoardColumnData;
  techAssessment: BoardColumnData;
  solutionPresentation: BoardColumnData;
  negotiation: BoardColumnData;
  engaged: BoardColumnData;
  wonBySales: BoardColumnData;
}> {
  // Search for issues that might be in different stages
  // Note: Status names may need to be adjusted based on actual JIRA configuration
  
  const [newIssues, techAssessmentIssues, solutionIssues, negotiationIssues, engagedIssues, wonIssues] = await Promise.all([
    searchJiraIssues('project = LIVE AND summary ~ "blockchain" AND status = "To Do"', undefined, 50),
    searchJiraIssues('project = LIVE AND summary ~ "TECH ASSESSMENT"', undefined, 50),
    searchJiraIssues('project = LIVE AND summary ~ "Solution"', undefined, 50),
    searchJiraIssues('project = LIVE AND summary ~ "Negotiation"', undefined, 50),
    searchJiraIssues('project = LIVE AND status = "In Progress"', undefined, 50),
    searchJiraIssues('project = LIVE AND status = "Done" AND summary ~ "blockchain"', undefined, 50),
  ]);

  return {
    new: {
      columnName: 'New',
      issues: newIssues.issues,
      count: newIssues.total,
    },
    techAssessment: {
      columnName: 'Tech Assessment',
      issues: techAssessmentIssues.issues,
      count: techAssessmentIssues.total,
    },
    solutionPresentation: {
      columnName: 'Solution Presentation',
      issues: solutionIssues.issues,
      count: solutionIssues.total,
    },
    negotiation: {
      columnName: 'Negotiation',
      issues: negotiationIssues.issues,
      count: negotiationIssues.total,
    },
    engaged: {
      columnName: 'Engaged',
      issues: engagedIssues.issues,
      count: engagedIssues.total,
    },
    wonBySales: {
      columnName: 'Won by Sales',
      issues: wonIssues.issues,
      count: wonIssues.total,
    },
  };
}

/**
 * Extract chain name from issue summary
 */
export function extractChainName(issue: JiraIssue): string {
  const summary = issue.fields.summary;
  
  // Patterns: [TECH ASSESSMENT]-ChainName, [TECH ASSESSMENT] ChainName, etc.
  const patterns = [
    /\[TECH ASSESSMENT\]-?(.+)/i,
    /\[TECH ASSESSMENT\]\s+(.+)/i,
    /TECH ASSESSMENT[:\-]\s*(.+)/i,
    /^(.+?)\s*[-–]\s*TECH ASSESSMENT/i,
  ];
  
  for (const pattern of patterns) {
    const match = summary.match(pattern);
    if (match) {
      return match[1].trim();
    }
  }
  
  // Fallback: try to extract from summary
  return summary.split(/[-–]/)[0].trim();
}

/**
 * Check if JIRA is configured
 */
export function isJiraConfigured(): boolean {
  try {
    getJiraConfig();
    return true;
  } catch {
    return false;
  }
}
