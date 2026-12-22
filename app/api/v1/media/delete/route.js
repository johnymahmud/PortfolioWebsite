import { errorResponse, requireAdmin, successResponse } from '@/lib/api-helpers';
import {
  extractCloudinaryPublicId,
  getCloudinaryConfig,
  signCloudinaryParams,
} from '@/lib/cloudinary';

/**
 * Shared handler for POST / DELETE /api/v1/media/delete
 * Cleans up one or more Cloudinary assets by URL or public_id.
 */
async function handleMediaDelete(request) {
  try {
    const { error: authError } = await requireAdmin(request);
    if (authError) return authError;

    const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
    const body = await request.json().catch(() => ({}));

    const urls = Array.isArray(body?.urls) ? body.urls : [];
    const directIds = Array.isArray(body?.publicIds) ? body.publicIds : [];

    const publicIds = new Set();
    directIds.forEach((id) => {
      if (id && typeof id === 'string') publicIds.add(id.trim());
    });
    urls.forEach((url) => {
      const extracted = extractCloudinaryPublicId(url);
      if (extracted) publicIds.add(extracted);
    });

    if (publicIds.size === 0) {
      return successResponse({ deleted: [], skipped: true }, null, 200, 'No Cloudinary assets to delete');
    }

    const deleted = [];
    const failed = [];

    for (const publicId of publicIds) {
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = signCloudinaryParams({ public_id: publicId, timestamp }, apiSecret);

      const form = new FormData();
      form.append('public_id', publicId);
      form.append('api_key', apiKey);
      form.append('timestamp', String(timestamp));
      form.append('signature', signature);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
        method: 'POST',
        body: form,
      });
      const json = await res.json().catch(() => null);

      if (res.ok && (json?.result === 'ok' || json?.result === 'not found')) {
        deleted.push(publicId);
      } else {
        failed.push({ public_id: publicId, error: json?.error?.message || json?.result || 'destroy failed' });
      }
    }

    return successResponse({ deleted, failed }, null, 200, 'Cloudinary cleanup completed');
  } catch (err) {
    console.error('Cloudinary delete error:', err);
    return errorResponse(err?.message || 'Unexpected error during media deletion.', 500);
  }
}

export async function POST(request) {
  return handleMediaDelete(request);
}

export async function DELETE(request) {
  return handleMediaDelete(request);
}
