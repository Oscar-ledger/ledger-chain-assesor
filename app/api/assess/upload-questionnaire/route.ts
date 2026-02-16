/**
 * POST /api/assess/upload-questionnaire
 *
 * Accepts a PDF file (multipart/form-data, field name: "file")
 * and returns extracted text for use in technical assessment (e.g. rawQuestionnaireData).
 *
 * Max file size: 10MB. Use in Stage 2 assess by passing the returned text as rawQuestionnaireData.
 */

import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export async function GET() {
  return NextResponse.json({
    description:
      'Upload a PDF of the technical assessment questionnaire; returns extracted text for use in Stage 2 assess.',
    usage: {
      method: 'POST',
      contentType: 'multipart/form-data',
      field: 'file',
      constraints: 'PDF only, max 10MB',
    },
    nextStep:
      'Pass the returned "text" as rawQuestionnaireData in POST /api/assess',
  });
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'No file provided. Use form field "file" with a PDF file.' },
        { status: 400 }
      );
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'File must be a PDF (application/pdf).' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: `File too large. Maximum size is ${MAX_SIZE / 1024 / 1024}MB.` },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // pdf-parse v2 uses PDFParse class: { data } -> getText() -> { text, total (pages) }
    const { PDFParse } = await import('pdf-parse');
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    await parser.destroy();

    return NextResponse.json({
      text: result.text ?? '',
      pages: result.total ?? undefined,
      filename: file.name,
    });
  } catch (e) {
    console.error('[upload-questionnaire] Error:', e);
    return NextResponse.json(
      {
        error:
          e instanceof Error ? e.message : 'Failed to extract text from PDF',
      },
      { status: 500 }
    );
  }
}
