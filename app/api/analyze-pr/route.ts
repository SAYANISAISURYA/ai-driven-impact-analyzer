import { NextRequest, NextResponse } from 'next/server';
import { analyzeImpact, type AnalysisRequest, type AnalysisResult } from '@/app/lib/ai-logic';

export async function POST(request: NextRequest) {
  try {
    const body: AnalysisRequest = await request.json();

    // Validate request
    if (!body.files || !Array.isArray(body.files) || body.files.length === 0) {
      return NextResponse.json(
        { error: 'Files array is required and must not be empty' },
        { status: 400 }
      );
    }

    if (!body.description || typeof body.description !== 'string') {
      return NextResponse.json(
        { error: 'Description is required' },
        { status: 400 }
      );
    }

    // Validate file names
    if (!body.files.every((file) => typeof file === 'string' && file.length > 0)) {
      return NextResponse.json(
        { error: 'All files must be non-empty strings' },
        { status: 400 }
      );
    }

    // Perform analysis
    const result: AnalysisResult = analyzeImpact(body);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
