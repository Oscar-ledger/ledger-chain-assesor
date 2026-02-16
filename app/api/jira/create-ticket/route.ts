import { NextRequest, NextResponse } from 'next/server';
import { createJiraTicket, isJiraConfigured } from '@/app/lib/jira-mcp';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Create JIRA ticket from assessment
 */
export async function POST(request: NextRequest) {
  try {
    if (!isJiraConfigured()) {
      return NextResponse.json(
        { 
          error: 'JIRA not configured',
          message: 'Please set JIRA_URL, JIRA_EMAIL, and JIRA_API_TOKEN environment variables'
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { chainName, complexity, priority, estimatedWeeks, assessmentId } = body;

    // Validate required fields
    if (!chainName || !complexity || !priority || !estimatedWeeks) {
      return NextResponse.json(
        { error: 'Missing required fields: chainName, complexity, priority, estimatedWeeks' },
        { status: 400 }
      );
    }

    // Validate complexity
    if (!['LOW', 'MEDIUM', 'HIGH'].includes(complexity)) {
      return NextResponse.json(
        { error: 'Invalid complexity. Must be LOW, MEDIUM, or HIGH' },
        { status: 400 }
      );
    }

    // Validate priority
    if (!['P0', 'P1', 'P2', 'P3'].includes(priority)) {
      return NextResponse.json(
        { error: 'Invalid priority. Must be P0, P1, P2, or P3' },
        { status: 400 }
      );
    }

    // Create ticket
    const result = await createJiraTicket({
      chainName,
      complexity,
      priority,
      estimatedWeeks: parseInt(estimatedWeeks),
      assessmentId,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('JIRA ticket creation error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to create JIRA ticket', message: errorMessage },
      { status: 500 }
    );
  }
}

