import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';

const CLOUDINARY_FOLDER = 'campus_complaint_portal/complaints';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB, mirrors multer limit in middleware/upload.js
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

/**
 * Very small custom error class so controllers can distinguish
 * "bad input from the client" (400) from "something broke" (500).
 */
export class ImageValidationError extends Error {}

/**
 * Rough validation for a base64 data-URI string, e.g.
 *   "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
 */
const validateBase64Image = (dataUri) => {
  const match = /^data:(image\/[a-zA-Z+]+);base64,(.+)$/.exec(dataUri);
  if (!match) {
    throw new ImageValidationError('Invalid image format. Expected a base64 image data URI.');
  }

  const [, mimeType, base64Payload] = match;
  if (!ALLOWED_MIME_TYPES.includes(mimeType.toLowerCase())) {
    throw new ImageValidationError('Only jpeg, jpg, png, webp and gif images are allowed.');
  }

  // Approximate decoded size from base64 length without actually decoding.
  const approxBytes = base64Payload.length * 0.75;
  if (approxBytes > MAX_IMAGE_BYTES) {
    throw new ImageValidationError('Image size must not exceed 5MB.');
  }

  return true;
};

/**
 * Uploads a base64 data-URI image (as produced by the existing
 * StudentComplaintForm.jsx FileReader flow) directly to Cloudinary.
 *
 * @param {string} dataUri - "data:image/png;base64,...."
 * @returns {Promise<{url: string, publicId: string}>}
 */
export const uploadBase64ImageToCloudinary = async (dataUri) => {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured. Check CLOUDINARY_* environment variables.');
  }

  validateBase64Image(dataUri);

  const result = await cloudinary.uploader.upload(dataUri, {
    folder: CLOUDINARY_FOLDER,
    resource_type: 'image',
    overwrite: false,
  });

  return { url: result.secure_url, publicId: result.public_id };
};

/**
 * Uploads an in-memory file buffer (from multer memoryStorage, used by the
 * dedicated POST /api/complaints/upload-image endpoint) to Cloudinary.
 *
 * @param {Buffer} buffer
 * @returns {Promise<{url: string, publicId: string}>}
 */
export const uploadBufferToCloudinary = (buffer) => {
  if (!isCloudinaryConfigured()) {
    return Promise.reject(new Error('Cloudinary is not configured. Check CLOUDINARY_* environment variables.'));
  }

  if (!buffer || buffer.length === 0) {
    return Promise.reject(new ImageValidationError('No image file received.'));
  }

  if (buffer.length > MAX_IMAGE_BYTES) {
    return Promise.reject(new ImageValidationError('Image size must not exceed 5MB.'));
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: CLOUDINARY_FOLDER, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    uploadStream.end(buffer);
  });
};

/**
 * Deletes a previously uploaded image from Cloudinary. Used when a
 * complaint's image is replaced (edit) or the complaint is deleted, so we
 * don't accumulate orphaned assets in the Cloudinary account.
 *
 * Failures are logged but never thrown, since a failed cleanup should not
 * block the primary complaint operation from succeeding.
 *
 * @param {string} publicId
 */
export const deleteImageFromCloudinary = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error(`Failed to delete Cloudinary asset ${publicId}:`, err.message);
  }
};

/**
 * Returns true if the given string already looks like an http(s) URL
 * (i.e. it's already hosted somewhere, most likely already on Cloudinary),
 * so we know to skip re-uploading it.
 */
export const isRemoteUrl = (value) => typeof value === 'string' && /^https?:\/\//i.test(value);

/**
 * Returns true if the given string looks like a base64 image data URI that
 * still needs to be uploaded to Cloudinary.
 */
export const isBase64Image = (value) => typeof value === 'string' && value.startsWith('data:image/');
