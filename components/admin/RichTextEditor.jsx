'use client';

import { useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';
import { uploadPortfolioImage } from '@/lib/supabase/storage';

const ReactQuill = dynamic(() => import('react-quill-new'), {
  ssr: false,
  loading: () => (
    <div style={{ height: '240px', background: '#ffffff', color: '#666', display: 'grid', placeItems: 'center', borderRadius: '8px', border: '1px solid #ddd' }}>
      Loading Rich Text Editor...
    </div>
  ),
});

export default function RichTextEditor({
  value,
  onChange,
  placeholder,
  uploadFolder = 'journal-inline',
}) {
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const folderRef = useRef(uploadFolder);
  folderRef.current = uploadFolder;

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ font: [] }, { header: [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ color: [] }, { background: [] }],
          [{ script: 'super' }, { script: 'sub' }],
          [{ header: '1' }, { header: '2' }, 'blockquote', 'code-block'],
          [{ list: 'ordered' }, { list: 'bullet' }],
          [{ indent: '-1' }, { indent: '+1' }],
          ['link', 'image', 'video', 'clean'],
        ],
        handlers: {
          image: function handleInlineImageUpload() {
            const quill = this.quill;
            const input = document.createElement('input');
            input.setAttribute('type', 'file');
            input.setAttribute('multiple', 'true');
            input.setAttribute('accept', 'image/jpeg,image/png,image/webp,image/gif');

            input.onchange = async () => {
              const files = Array.from(input.files || []);
              if (files.length === 0) return;

              setUploadError('');
              setUploadingImage(true);
              try {
                let insertAt = (quill.getSelection(true) || { index: quill.getLength() }).index;
                for (const file of files) {
                  const publicUrl = await uploadPortfolioImage(file, folderRef.current, {
                    maxWidth: 1600,
                    quality: 0.86,
                  });
                  quill.insertEmbed(insertAt, 'image', publicUrl, 'user');
                  insertAt += 1;
                }
                quill.setSelection(insertAt, 0);
              } catch (err) {
                setUploadError(err.message || 'Inline image upload failed.');
              } finally {
                setUploadingImage(false);
              }
            };

            input.click();
          },
        },
      },
    }),
    []
  );

  return (
    <div className="journal-rich-editor-wrapper">
      <ReactQuill
        theme="snow"
        value={value || ''}
        onChange={onChange}
        modules={modules}
        placeholder={placeholder || 'Write your article, essay, poem or story here...'}
      />
      {uploadingImage && (
        <small style={{ color: '#3b82f6', marginTop: '0.45rem', display: 'block' }}>
          Optimizing and uploading image(s) to Cloudinary CDN…
        </small>
      )}
      {uploadError && (
        <small style={{ color: '#f87171', marginTop: '0.45rem', display: 'block' }}>
          Error: {uploadError}
        </small>
      )}
    </div>
  );
}
