import { NextRequest, NextResponse } from 'next/server';
import { promptTracker } from '@/app/lib/prompt-tracker';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Get debug information for an assessment
 * Used by developer view to display prompts, API calls, etc.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const assessmentId = searchParams.get('assessmentId');

    if (!assessmentId) {
      return NextResponse.json(
        { error: 'Assessment ID is required' },
        { status: 400 }
      );
    }

    const trackingData = promptTracker.getTrackingData(assessmentId);

    if (!trackingData) {
      return NextResponse.json(
        { error: 'Assessment not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(trackingData);
  } catch (error) {
    console.error('Debug API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

