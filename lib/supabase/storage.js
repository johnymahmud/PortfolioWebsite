import { supabase } from './client';

export const PORTFOLIO_BUCKET = 'portfolio-assets';
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

/**
 * Validate uploaded image file type and size before optimization or upload
 */
export function validateImageFile(file) {
  if (!file || typeof file !== 'object') {
    throw new Error('No file selected.');
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Unsupported file format. Please upload a JPG, PNG, WebP, or GIF image.');
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    throw new Error(`Image is too large (${sizeMb} MB). Maximum allowed size is 5 MB.`);
  }
}

/**
 * Resize and convert raster images (JPG/PNG/WebP) to WebP in-browser before upload
 */
export async function optimizeImageForUpload(
  file,
  { maxWidth = 1920, maxHeight = 1920, quality = 0.84 } = {}
) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return file;
  }

  // Keep animated GIFs intact and skip tiny already-optimized images
  if (file.type === 'image/gif' || file.size <= 160 * 1024) {
    return file;
  }

  try {
    const objectUrl = URL.createObjectURL(file);
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to decode image for optimization.'));
      image.src = objectUrl;
    });
    URL.revokeObjectURL(objectUrl);

    let targetWidth = img.naturalWidth || img.width;
    let targetHeight = img.naturalHeight || img.height;

    if (!targetWidth || !targetHeight) {
      return file;
    }

    const widthRatio = maxWidth / targetWidth;
    const heightRatio = maxHeight / targetHeight;
    const scale = Math.min(1, widthRatio, heightRatio);

    targetWidth = Math.round(targetWidth * scale);
    targetHeight = Math.round(targetHeight * scale);

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const targetMime = 'image/webp';
    const blob = await new Promise((resolve) => {
      canvas.toBlob((result) => resolve(result), targetMime, quality);
    });

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^/.]+$/, '') || 'image';
    return new File([blob], `${baseName}.webp`, {
      type: targetMime,
      lastModified: Date.now(),
    });
  } catch (err) {
    console.warn('Client-side image optimization skipped:', err);
    return file;
  }
}

/**
 * Validate, optimize, and upload an image directly to Supabase Storage (no Base64 fallback)
 */
export async function uploadPortfolioImage(file, folder = 'uploads', optimizeOptions = {}) {
  validateImageFile(file);
  const optimizedFile = await optimizeImageForUpload(file, optimizeOptions);

  const ext = (optimizedFile.name.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '');
  const cleanFolder = String(folder || 'uploads').replace(/^\/+|\/+$/g, '');
  const filePath = `${cleanFolder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`;

  const { data, error } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .upload(filePath, optimizedFile, {
      cacheControl: '31536000',
      upsert: false,
      contentType: optimizedFile.type,
    });

  if (error || !data) {
    throw new Error(error?.message || 'Failed to upload image to Supabase Storage.');
  }

  const { data: publicUrlData } = supabase.storage
    .from(PORTFOLIO_BUCKET)
    .getPublicUrl(data.path);

  if (!publicUrlData?.publicUrl) {
    throw new Error('Could not resolve public URL for uploaded asset.');
  }

  return publicUrlData.publicUrl;
}

export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Validate and upload a PDF CV document to Supabase Storage
 */
export async function uploadPortfolioDocument(file, folder = 'cv') {
  if (!file || typeof file !== 'object') {
    throw new Error('No file selected.');
  }
  if (file.type !== 'application/pdf') {
    throw new Error('Only PDF files are supported for custom CV upload.');
  }
  if (file.size > MAX_PDF_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    throw new Error(`PDF is too large (${sizeMb} MB). Maximum allowed size is 10 MB.`);
  }

  const cleanFolder = String(folder || 'cv').replace(/^\/+|\/+$/g, '');
  const filePath = `${cleanFolder}/shah-mahmud-cv-${Date.now()}.pdf`;

  const { data, error } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: 'application/pdf',
    });

  if (error || !data) {
    throw new Error(error?.message || 'Failed to upload PDF to Supabase Storage.');
  }

  const { data: publicUrlData } = supabase.storage
    .from(PORTFOLIO_BUCKET)
    .getPublicUrl(data.path);

  if (!publicUrlData?.publicUrl) {
    throw new Error('Could not resolve public URL for uploaded PDF.');
  }

  return publicUrlData.publicUrl;
}

/**
 * Extract storage object path inside portfolio-assets from a Supabase public URL
 */
export function extractStoragePathFromUrl(url) {
  if (!url || typeof url !== 'string' || url.startsWith('data:')) {
    return null;
  }

  const marker = `/storage/v1/object/public/${PORTFOLIO_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;

  const rawPath = url.slice(idx + marker.length).split('?')[0];
  return decodeURIComponent(rawPath);
}

/**
 * Extract any inline Supabase portfolio-assets URLs embedded inside HTML content
 */
export function extractInlineStoragePaths(html) {
  if (!html || typeof html !== 'string') return [];
  const regex = new RegExp(
    `https?:\\/\\/[^"'\\s>]+\\/storage\\/v1\\/object\\/public\\/${PORTFOLIO_BUCKET}\\/([^"'\\s?>]+)`,
    'g'
  );
  const paths = new Set();
  let match;
  while ((match = regex.exec(html)) !== null) {
    if (match[1]) {
      paths.add(decodeURIComponent(match[1]));
    }
  }
  return Array.from(paths);
}

/**
 * Delete one or more Supabase Storage objects cleanly without failing the caller
 */
export async function deletePortfolioAssets(urlsOrPaths = []) {
  const paths = new Set();
  urlsOrPaths.forEach((entry) => {
    if (!entry) return;
    if (entry.startsWith('http://') || entry.startsWith('https://')) {
      const extracted = extractStoragePathFromUrl(entry);
      if (extracted) paths.add(extracted);
    } else if (!entry.startsWith('data:')) {
      paths.add(entry);
    }
  });

  if (paths.size === 0) return;

  try {
    const { error } = await supabase.storage
      .from(PORTFOLIO_BUCKET)
      .remove(Array.from(paths));
    if (error) {
      console.warn('Storage cleanup warning:', error.message);
    }
  } catch (err) {
    console.warn('Storage cleanup error:', err);
  }
}
