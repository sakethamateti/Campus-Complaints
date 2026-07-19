import { v2 as cloudinary } from 'cloudinary';

/**
 * Cloudinary configuration
 * -------------------------------------------------------------------------
 * Reads credentials from environment variables so that no secret ever gets
 * committed to source control. These three values come from the Cloudinary
 * Dashboard (Settings -> API Keys) after creating a free Cloudinary account.
 *
 *   CLOUDINARY_CLOUD_NAME
 *   CLOUDINARY_API_KEY
 *   CLOUDINARY_API_SECRET
 */
export const configureCloudinary = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    console.warn(
      '\n========================================================================\n' +
      'WARNING: Cloudinary environment variables are missing.\n' +
      'Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET\n' +
      'in your .env file to enable complaint image uploads.\n' +
      '========================================================================\n'
    );
    return false;
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true, // always return https:// URLs
  });

  console.log('Cloudinary configured successfully.');
  return true;
};

export const isCloudinaryConfigured = () => {
  const cfg = cloudinary.config();
  return Boolean(cfg.cloud_name && cfg.api_key && cfg.api_secret);
};

export default cloudinary;
