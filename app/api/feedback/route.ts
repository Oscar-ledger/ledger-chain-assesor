import { NextRequest, NextResponse } from 'next/server';
import { FeedbackData } from '@/app/types/assessment';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Store user feedback
 */
export async function POST(request: NextRequest) {
  try {
    const body: FeedbackData = await request.json();

    if (!body.rating || body.rating < 1 || body.rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    // In a real implementation, store in database
    // For now, just log and return success
    const feedback = {
      assessmentId: body.assessmentId,
      chainName: body.chainName,
      rating: body.rating,
      helpful: body.helpful,
      comments: body.comments,
      timestamp: body.timestamp || new Date().toISOString(),
    };
    
    console.log('Feedback received:', feedback);

    return NextResponse.json({
      success: true,
      message: 'Feedback received',
    });
  } catch (error) {
    console.error('Feedback API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

