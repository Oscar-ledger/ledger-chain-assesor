/**
 * JIRA SYNC UTILITIES
 * 
 * Helper functions to sync data from Jira into the application
 * Uses Atlassian MCP server for authentication
 */

interface JiraIssueData {
  key: string;
  summary: string;
  status: string;
  assignee?: {
    displayName: string;
    emailAddress: string;
  };
  priority: string;
  description?: string;
  labels: string[];
}

/**
 * Fetch a Jira issue by key
 * Note: This uses MCP tools which are available in the Cursor environment
 */
export async function fetchJiraIssue(issueKey: string): Promise<JiraIssueData | null> {
  try {
    // This would be called via MCP in the actual implementation
    // For now, return structure
    return null;
  } catch (error) {
    console.error(`Failed to fetch Jira issue ${issueKey}:`, error);
    return null;
  }
}

/**
 * Search for tech assessment issues
 */
export async function searchTechAssessments(): Promise<JiraIssueData[]> {
  // JQL: project = LIVE AND summary ~ "TECH ASSESSMENT"
  // This would use MCP searchJiraIssuesUsingJql
  return [];
}

/**
 * Extract chain name from Jira summary
 */
export function extractChainNameFromSummary(summary: string): string {
  // Format: [TECH ASSESSMENT]-ChainName or [TECH ASSESSMENT] ChainName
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
  
  return summary;
}

/**
 * Map Jira status to pipeline status
 */
export function mapJiraStatusToPipelineStatus(jiraStatus: string): 'TECH_ASSESSMENT' | 'WIP' | 'COMPLETED' | 'CANCELLED' {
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
 * Get latest Rialo assessment data
 * Fetched from LIVE-24819
 */
export const RIALO_ASSESSMENT = {
  jiraTicket: 'LIVE-24819',
  status: 'Done',
  priority: 'High',
  assignee: 'Livio AIT-ALI',
  scope: [
    'Send & receive',
    'Token support',
    'Swap',
    'Staking',
    'LES Support',
  ],
  assessmentDoc: 'https://docs.google.com/document/d/1w997p-NB_i-ZReIkxOOjHgQUN0fAGlGzSYW4gt9ThE4/edit',
  lastUpdated: '2026-02-04',
};
