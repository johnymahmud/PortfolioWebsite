import { errorResponse, requireAdmin, successResponse } from '@/lib/api-helpers';
import { getCloudinaryConfig, signCloudinaryParams } from '@/lib/cloudinary';

const MAX_IMAGE_BYTES = 12 * 1024 * 1024; // 12 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

/**
 * POST /api/v1/media/upload
 * Admin-only signed image upload to Cloudinary CDN.
 */
export async function POST(request) {
  try {
    const { error: authError } = await requireAdmin(request);
    if (authError) return authError;

    const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();

    const incomingForm = await request.formData();
    const file = incomingForm.get('file');
    const rawFolder = incomingForm.get('folder') || 'uploads';

    if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
      return errorResponse('No valid image file provided.', 400);
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return errorResponse('Unsupported format. Please upload JPG, PNG, WebP, or GIF.', 400);
    }

    if (file.size > MAX_IMAGE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      return errorResponse(`Image too large (${sizeMb} MB). Maximum allowed size is 12 MB.`, 400);
    }

    const cleanFolder = String(rawFolder)
      .replace(/[^a-zA-Z0-9/_-]/g, '')
      .replace(/^\/+|\/+$/g, '') || 'uploads';
    const cloudinaryFolder = `portfolio/${cleanFolder}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const signature = signCloudinaryParams(
      {
        folder: cloudinaryFolder,
        public_id: publicId,
        timestamp,
      },
      apiSecret
    );

    const uploadBody = new FormData();
    uploadBody.append('file', file);
    uploadBody.append('api_key', apiKey);
    uploadBody.append('timestamp', String(timestamp));
    uploadBody.append('folder', cloudinaryFolder);
    uploadBody.append('public_id', publicId);
    uploadBody.append('signature', signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: uploadBody,
      }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok || !result?.secure_url) {
      const message = result?.error?.message || 'Cloudinary upload failed.';
      return errorResponse(message, response.status >= 400 ? response.status : 502);
    }

    return successResponse(
      {
        url: result.secure_url,
        public_id: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes,
        provider: 'cloudinary',
      },
      null,
      201,
      'Image uploaded to Cloudinary CDN'
    );
  } catch (err) {
    console.error('Cloudinary upload error:', err);
    return errorResponse(err?.message || 'Unexpected error during media upload.', 500);
  }
}
