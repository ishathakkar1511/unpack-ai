import { AppError } from '../middleware/errorHandler.js';
import { extractPdfText } from '../services/pdfService.js';

export async function extractDocument(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError('No file uploaded. Send a PDF in the "file" field.', 400);
    }

    const { text, truncated, pageCount, originalCharCount } = await extractPdfText(req.file.buffer);

    res.json({
      text,
      filename: req.file.originalname.slice(0, 255),
      page_count: pageCount,
      char_count: text.length,
      original_char_count: originalCharCount,
      truncated,
    });
  } catch (err) {
    next(err);
  }
}