import { NextRequest, NextResponse } from 'next/server';
import { extractDocumentText } from '@/app/lib/document-search';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Handle document upload
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Extract text from document
    const text = await extractDocumentText(file);

    return NextResponse.json({
      success: true,
      filename: file.name,
      size: file.size,
      type: file.type,
      content: text,
      extracted: true,
    });
  } catch (error) {
    console.error('Document upload error:', error);
    return NextResponse.json(
      { error: 'Document upload failed' },
      { status: 500 }
    );
  }
}

