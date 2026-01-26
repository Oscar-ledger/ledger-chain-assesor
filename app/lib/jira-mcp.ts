/**
 * JIRA MCP CLIENT
 * 
 * Integration with JIRA via MCP (Model Context Protocol)
 * Creates tickets with assessment summaries
 */

interface JiraTicketData {
  chainName: string;
  complexity: 'LOW' | 'MEDIUM' | 'HIGH';
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  estimatedWeeks: number;
  assessmentId?: string;
}

interface JiraTicketResponse {
  ticketKey: string;
  ticketUrl: string;
  success: boolean;
}

/**
 * Map priority to JIRA priority
 */
function mapPriorityToJira(priority: 'P0' | 'P1' | 'P2' | 'P3'): string {
  switch (priority) {
    case 'P0':
      return 'Highest';
    case 'P1':
      return 'High';
    case 'P2':
      return 'Medium';
    case 'P3':
      return 'Low';
    default:
      return 'Medium';
  }
}

/**
 * Create JIRA ticket with assessment summary
 * 
 * Note: This is a placeholder implementation. In production, you would:
 * 1. Use JIRA REST API or MCP server
 * 2. Authenticate with JIRA credentials
 * 3. Create ticket in the appropriate project
 */
export async function createJiraTicket(data: JiraTicketData): Promise<JiraTicketResponse> {
  // Check if JIRA is configured
  const jiraUrl = process.env.JIRA_URL;
  const jiraEmail = process.env.JIRA_EMAIL;
  const jiraApiToken = process.env.JIRA_API_TOKEN;
  const jiraProjectKey = process.env.JIRA_PROJECT_KEY || 'CHAIN';

  if (!jiraUrl || !jiraEmail || !jiraApiToken) {
    throw new Error('JIRA not configured. Please set JIRA_URL, JIRA_EMAIL, and JIRA_API_TOKEN environment variables.');
  }

  // Build ticket summary and description
  const summary = `[${data.complexity}] ${data.chainName} Integration Assessment`;
  const description = `
Chain: ${data.chainName}
Complexity: ${data.complexity}
Priority: ${data.priority}
Estimated Timeline: ${data.estimatedWeeks} weeks

${data.assessmentId ? `Assessment ID: ${data.assessmentId}` : ''}

This ticket was automatically created from the Chain Integration Assessment Tool.
  `.trim();

  // Create ticket via JIRA REST API
  try {
    const response = await fetch(`${jiraUrl}/rest/api/3/issue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from(`${jiraEmail}:${jiraApiToken}`).toString('base64')}`,
      },
      body: JSON.stringify({
        fields: {
          project: {
            key: jiraProjectKey,
          },
          summary: summary,
          description: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: description,
                  },
                ],
              },
            ],
          },
          issuetype: {
            name: 'Task',
          },
          priority: {
            name: mapPriorityToJira(data.priority),
          },
          labels: ['blockchain-integration', data.complexity.toLowerCase()],
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`JIRA API error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();

    return {
      ticketKey: result.key,
      ticketUrl: `${jiraUrl}/browse/${result.key}`,
      success: true,
    };
  } catch (error) {
    console.error('JIRA ticket creation error:', error);
    throw error;
  }
}

/**
 * Check if JIRA is configured
 */
export function isJiraConfigured(): boolean {
  return !!(
    process.env.JIRA_URL &&
    process.env.JIRA_EMAIL &&
    process.env.JIRA_API_TOKEN
  );
}

