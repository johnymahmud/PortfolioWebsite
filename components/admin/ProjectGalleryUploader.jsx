'use client';

import { useState, useId } from 'react';
import { uploadPortfolioImage } from '@/lib/supabase/storage';
import { getOptimizedImageUrl, MEDIA_PRESETS, normalizeGalleryImages } from '@/lib/media-url';

/**
 * Modular Behance-style multi-image gallery uploader for Portfolio Projects.
 * Supports multi-file picker, drag-and-drop, captions, and vertical stack ordering.
 */
export default function ProjectGalleryUploader({ images = [], onChange }) {
  const inputId = useId();
  const [uploadingCount, setUploadingCount] = useState(0);
  const [totalToUpload, setTotalToUpload] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const safeImages = normalizeGalleryImages(images);

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f && f.type?.startsWith('image/'));
    if (files.length === 0) return;

    setUploadError('');
    setTotalToUpload(files.length);
    setUploadingCount(0);

    const uploadedItems = [];
    const errors = [];

    for (let i = 0; i < files.length; i += 1) {
      setUploadingCount(i + 1);
      try {
        const publicUrl = await uploadPortfolioImage(files[i], 'project-gallery');
        uploadedItems.push({
          url: publicUrl,
          caption: '',
          order: safeImages.length + uploadedItems.length + 1,
        });
      } catch (err) {
        errors.push(`${files[i].name}: ${err.message || 'Upload failed'}`);
      }
    }

    if (uploadedItems.length > 0) {
      onChange([...safeImages, ...uploadedItems]);
    }
    if (errors.length > 0) {
      setUploadError(errors.join(' | '));
    }

    setUploadingCount(0);
    setTotalToUpload(0);
  };

  const moveItem = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= safeImages.length) return;
    const next = [...safeImages];
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    onChange(next.map((item, i) => ({ ...item, order: i + 1 })));
  };

  const updateCaption = (idx, caption) => {
    const next = safeImages.map((item, i) => (i === idx ? { ...item, caption } : item));
    onChange(next);
  };

  const removeItem = (idx) => {
    const next = safeImages
      .filter((_, i) => i !== idx)
      .map((item, i) => ({ ...item, order: i + 1 }));
    onChange(next);
  };

  return (
    <div className="project-studio-card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '0.85rem',
        }}
      >
        <div>
          <label
            htmlFor={inputId}
            style={{
              display: 'block',
              fontSize: '0.75rem',
              fontWeight: 600,
              letterSpacing: '0.08em',
              color: '#a1a1aa',
            }}
          >
            PROJECT GALLERY IMAGES (BEHANCE MULTI-IMAGE STACK · {safeImages.length})
          </label>
          <small style={{ color: '#71717a' }}>
            Upload multiple artworks/slides at once via Cloudinary CDN. Visitors scroll through them vertically.
          </small>
        </div>

        <label
          htmlFor={inputId}
          className="admin-primary-button"
          style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
        >
          {uploadingCount > 0
            ? `Uploading ${uploadingCount}/${totalToUpload}...`
            : '＋ Add Images (Multi-Select)'}
        </label>

        <input
          id={inputId}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif"
          style={{ display: 'none' }}
          onChange={(e) => {
            if (e.target.files?.length) {
              handleFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />
      </div>

      {/* Drag & Drop Multi-Upload Zone */}
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer?.files?.length) {
            handleFiles(e.dataTransfer.files);
          }
        }}
        className={`project-gallery-dropzone ${isDragging ? 'is-dragging' : ''}`}
      >
        <strong>＋ Drag &amp; drop multiple images here, or click to browse</strong>
        <span>Supports JPG, PNG, WebP, GIF (Max 12 MB each · Auto-optimized on Cloudinary)</span>
      </label>

      {uploadError && (
        <small style={{ color: '#f87171', marginTop: '0.6rem', display: 'block' }}>
          {uploadError}
        </small>
      )}

      {/* Uploaded Multi-Image Stack Preview & Controls */}
      {safeImages.length > 0 && (
        <div className="project-gallery-list">
          {safeImages.map((img, idx) => {
            const url = img.url;
            const caption = img.caption || '';
            return (
              <div key={`${url}-${idx}`} className="project-gallery-item">
                <div className="project-gallery-item-media">
                  <img
                    src={getOptimizedImageUrl(url, MEDIA_PRESETS.thumb)}
                    alt={caption || `Gallery slide ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="project-gallery-item-badge">#{idx + 1}</span>
                </div>

                <div className="project-gallery-item-body">
                  <input
                    type="text"
                    placeholder={`Caption for image #${idx + 1} (optional)...`}
                    value={caption}
                    onChange={(e) => updateCaption(idx, e.target.value)}
                  />
                </div>

                <div className="project-gallery-item-actions">
                  <button
                    type="button"
                    className="admin-secondary-button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    title="Move Up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="admin-secondary-button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === safeImages.length - 1}
                    title="Move Down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="admin-danger-button"
                    onClick={() => removeItem(idx)}
                    title="Remove image"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
