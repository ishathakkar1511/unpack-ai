import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import { AppError } from '../middleware/errorHandler.js';

export const MAX_EXTRACT_CHARS = 20000; // matches validate.js
const MAX_PAGES = 100;

function normalize(raw) {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/-\n(?=[a-z])/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function truncate(text, limit) {
  if (text.length <= limit) return { text, truncated: false };
  let cut = text.slice(0, limit);
  const floor = Math.floor(limit * 0.9);
  const boundary = Math.max(cut.lastIndexOf('\n\n'), cut.lastIndexOf('. '));
  if (boundary > floor) cut = cut.slice(0, boundary + 1);
  return { text: cut.trim(), truncated: true };
}

export async function extractPdfText(buffer) {
  if (!buffer || buffer.length < 5 || buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
    throw new AppError('This file is not a valid PDF.', 400);
  }

  let data;
  try {
    data = await pdfParse(buffer, { max: MAX_PAGES });
  } catch (err) {
    const msg = String(err?.message || '');
    if (/password|encrypted/i.test(msg)) {
      throw new AppError('This PDF is password-protected. Remove the password and try again.', 422);
    }
    console.error('PDF parse error:', err);
    throw new AppError('Could not read this PDF. It may be corrupted.', 422);
  }

  const cleaned = normalize(data.text || '');

  if (cleaned.length < 20) {
    throw new AppError(
      'No readable text found. This looks like a scanned or image-only PDF, which is not supported yet.',
      422
    );
  }

  const { text, truncated } = truncate(cleaned, MAX_EXTRACT_CHARS);

  return {
    text,
    truncated,
    pageCount: data.numpages,
    originalCharCount: cleaned.length,
  };
}