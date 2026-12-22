import crypto from 'crypto';
export { extractCloudinaryPublicId, getOptimizedImageUrl } from './media-url';

/**
 * Resolve server-side Cloudinary credentials cleanly from environment variables.
 */
export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      'Cloudinary credentials missing in .env.local (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).'
    );
  }

  return { cloudName, apiKey, apiSecret };
}

/**
 * Generate SHA-1 signature required by Cloudinary signed REST API.
 */
export function signCloudinaryParams(params = {}, apiSecret) {
  const paramString = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');

  return crypto
    .createHash('sha1')
    .update(`${paramString}${apiSecret}`)
    .digest('hex');
}
