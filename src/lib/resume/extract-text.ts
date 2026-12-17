import * as pdfjsLib from 'pdfjs-dist';

// Configure pdfjs worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

/**
 * Extract text from a PDF file buffer
 * Uses pdfjs-dist which works in Node.js environment
 */
export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    // Load the PDF document
    const data = new Uint8Array(buffer);
    const pdf = await pdfjsLib.getDocument({ data }).promise;

    let fullText = '';

    // Extract text from each page
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();

      // Combine text items with proper spacing
      const pageText = textContent.items
        .filter((item): item is { str: string; dir: string; transform: unknown[]; width: number; height: number; fontName: string; hasEOL: boolean } => 'str' in item && 'dir' in item && 'transform' in item && 'width' in item && 'height' in item && 'fontName' in item && 'hasEOL' in item)
        .map(item => item.str)
        .join(' ');

      fullText += pageText + '\n\n';
    }

    return fullText.trim();
  } catch (error) {
    console.error('PDF text extraction error:', error);
    throw new Error('Failed to extract text from PDF. The file may be corrupted, password-protected, or scanned.');
  }
}

/**
 * Check if a file is a valid PDF by checking magic bytes
 */
export function isValidPDF(buffer: Buffer): boolean {
  // PDF files start with %PDF
  return buffer.length >= 4 && buffer.subarray(0, 4).toString() === '%PDF';
}

/**
 * Get PDF info without full extraction
 */
export async function getPDFInfo(buffer: Buffer): Promise<{ pageCount: number; isEncrypted: boolean }> {
  const data = new Uint8Array(buffer);
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  return {
    pageCount: pdf.numPages,
    isEncrypted: false, // pdfjs doesn't easily expose this
  };
}