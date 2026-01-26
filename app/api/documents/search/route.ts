import { NextRequest, NextResponse } from 'next/server';
import { searchChainDocs } from '@/app/lib/document-search';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Search for chain documentation
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const chainName = searchParams.get('chainName');

    if (!chainName) {
      return NextResponse.json(
        { error: 'Chain name is required' },
        { status: 400 }
      );
    }

    const result = await searchChainDocs(chainName);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Document search error:', error);
    return NextResponse.json(
      { error: 'Document search failed' },
      { status: 500 }
    );
  }
}

