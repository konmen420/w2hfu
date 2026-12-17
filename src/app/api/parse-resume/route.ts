import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromPDF, isValidPDF } from '@/lib/resume/extract-text';
import { parseResumeText } from '@/lib/resume/parser';
import { Profile } from '@/lib/schemas/profile';

// Configuration
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPE = 'application/pdf';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    // Validate file exists
    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded. Please select a PDF file.' },
        { status: 400 }
      );
    }

    // Validate file type
    if (file.type !== ALLOWED_MIME_TYPE) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a PDF file.' },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)} MB.` },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Validate PDF magic bytes
    if (!isValidPDF(buffer)) {
      return NextResponse.json(
        { error: 'Invalid PDF file. The file may be corrupted or not a valid PDF.' },
        { status: 400 }
      );
    }

    // Extract text from PDF
    let text: string;
    try {
      text = await extractTextFromPDF(buffer);
    } catch (extractError) {
      console.error('PDF extraction error:', extractError);
      return NextResponse.json(
        { error: 'We couldn\'t extract readable text from this PDF. Please try a text-based resume PDF (not scanned/image-based).' },
        { status: 400 }
      );
    }

    // Check if text was extracted
    if (!text || text.trim().length < 50) {
      return NextResponse.json(
        { error: 'The PDF appears to be empty or contains no extractable text. Please ensure it\'s a text-based PDF.' },
        { status: 400 }
      );
    }

    // Parse resume text into structured profile
    let profile: Profile;
    try {
      profile = parseResumeText(text);
    } catch (parseError) {
      console.error('Resume parsing error:', parseError);
      return NextResponse.json(
        { error: 'Failed to parse resume. The format may not be recognized.' },
        { status: 500 }
      );
    }

    // Return structured profile
    return NextResponse.json({ profile });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}