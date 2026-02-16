import { NextRequest, NextResponse } from 'next/server';
import { getBlockchainOpportunitiesBoard, isJiraConfigured } from '@/app/lib/jira-client';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * GET /api/jira/board
 * 
 * Get blockchain opportunities board data organized by columns
 * Returns data similar to the Confluence database view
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

    const board = await getBlockchainOpportunitiesBoard();

    return NextResponse.json({
      success: true,
      board,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error('JIRA board fetch error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to fetch board data', message: errorMessage },
      { status: 500 }
    );
  }
}
