/**
 * Client- & server-safe Cloudinary URL parser and optimizer helpers.
 * Keeps Node-only crypto utilities strictly isolated inside lib/cloudinary.js.
 */

export const MEDIA_PRESETS = {
  thumb: { width: 320, quality: 'auto', format: 'auto' },
  card: { width: 960, quality: 'auto', format: 'auto' },
  modal: { width: 1800, quality: 'auto', format: 'auto' },
  hero: { width: 1920, quality: 'auto', format: 'auto' },
};

export function extractCloudinaryPublicId(url) {
  if (!url || typeof url !== 'string') return null;

  const marker = '/image/upload/';
  const idx = url.indexOf(marker);
  if (!url.includes('res.cloudinary.com/') || idx === -1) {
    return null;
  }

  const remainder = url.slice(idx + marker.length).split('?')[0];
  const segments = remainder.split('/').filter(Boolean);

  // Strip optional transformation segment(s) before version segment
  while (
    segments.length > 1 &&
    !/^v\d+$/.test(segments[0]) &&
    /^[a-z]{1,3}_[^/]+/i.test(segments[0])
  ) {
    segments.shift();
  }

  // Strip version prefix (e.g. v1734900000)
  if (segments.length > 1 && /^v\d+$/.test(segments[0])) {
    segments.shift();
  }

  const fullPath = segments.join('/');
  return fullPath.replace(/\.[^/.]+$/, '') || null;
}

/**
 * Inject responsive CDN transformations (f_auto, q_auto) into Cloudinary URLs;
 * leaves Supabase, Unsplash, data URLs, and local /assets paths untouched.
 */
export function getOptimizedImageUrl(url, { width, quality = 'auto', format = 'auto' } = {}) {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com/') || !url.includes('/image/upload/')) {
    return url;
  }

  const marker = '/image/upload/';
  const [prefix, rest] = url.split(marker);
  if (!rest || rest.startsWith('f_') || rest.startsWith('q_') || rest.startsWith('w_')) {
    return url;
  }

  const transforms = [`f_${format}`, `q_${quality}`];
  if (width && Number.isFinite(Number(width))) {
    transforms.push(`w_${Math.round(Number(width))}`, 'c_limit');
  }

  return `${prefix}${marker}${transforms.join(',')}/${rest}`;
}

/**
 * Normalize gallery_images across JSONB objects, TEXT[] JSON-strings, and legacy URL strings.
 */
export function normalizeGalleryImages(list) {
  if (!Array.isArray(list)) return [];

  return list
    .map((item, idx) => {
      let resolved = item;
      if (typeof resolved === 'string') {
        const trimmed = resolved.trim();
        if (trimmed.startsWith('{')) {
          try {
            resolved = JSON.parse(trimmed);
          } catch {
            // Fall through as string URL if malformed JSON
          }
        }
      }

      if (typeof resolved === 'string') {
        const cleanUrl = resolved.trim();
        if (!cleanUrl) return null;
        return { url: cleanUrl, caption: '', order: idx + 1 };
      }

      if (resolved && typeof resolved === 'object' && resolved.url) {
        return {
          url: String(resolved.url).trim(),
          caption: String(resolved.caption || ''),
          order: Number(resolved.order) || idx + 1,
        };
      }

      return null;
    })
    .filter(Boolean);
}

/**
 * Rewrite inline Cloudinary image URLs inside rich HTML content for responsive delivery.
 */
export function optimizeHtmlMediaUrls(html, options = MEDIA_PRESETS.modal) {
  if (!html || typeof html !== 'string' || !html.includes('res.cloudinary.com/')) {
    return html;
  }

  return html.replace(
    /https?:\/\/res\.cloudinary\.com\/[^"'\s>]+\/image\/upload\/[^"'\s>]+/g,
    (match) => getOptimizedImageUrl(match, options)
  );
}
