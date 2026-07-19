import multer from 'multer';
import path from 'path';

/**
 * Multer is now configured with memoryStorage instead of diskStorage.
 * Images are no longer written to the local filesystem — the raw file
 * buffer is handed off to backend/utils/imageUpload.js, which streams it
 * straight to Cloudinary. This middleware backs the dedicated
 * POST /api/complaints/upload-image endpoint.
 */
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only images are allowed (jpeg, jpg, png, webp, gif).'), false);
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter,
});

/**
 * Normalizes multer's error (thrown before route handlers run) into the
 * same { success, message } JSON shape used by the rest of the API.
 */
export const handleUploadErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  }
  if (err) {
    return res.status(400).json({ success: false, message: err.message || 'Image upload failed.' });
  }
  next();
};
