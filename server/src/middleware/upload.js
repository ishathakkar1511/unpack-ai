import multer from 'multer';
import { AppError } from './errorHandler.js';

export const MAX_PDF_BYTES = 8 * 1024 * 1024; // 8 MB

const storage = multer.memoryStorage(); // never written to disk

function fileFilter(req, file, cb) {
  const isPdf =
    file.mimetype === 'application/pdf' &&
    file.originalname.toLowerCase().endsWith('.pdf');

  if (!isPdf) {
    return cb(new AppError('Only PDF files are supported.', 400));
  }
  cb(null, true);
}

export const uploadPdf = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_PDF_BYTES, files: 1 },
}).single('file');