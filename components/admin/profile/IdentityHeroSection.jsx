'use client';

export default function IdentityHeroSection({
  form,
  cardBoxStyle,
  uploadingField,
  updateField,
  updateSocial,
  updateArrayItem,
  addArrayItem,
  removeArrayItem,
  handleImageUpload,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={cardBoxStyle}>
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Core Identity & Story</h3>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label>BRAND NAME (HEADER)</label>
            <input
              type="text"
              value={form.brand_name}
              onChange={(e) => updateField('brand_name', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>FULL NAME (ABOUT & CV)</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => updateField('full_name', e.target.value)}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label>HEADLINE ROLE / DESIGNATION</label>
            <input
              type="text"
              value={form.headline_role}
              onChange={(e) => updateField('headline_role', e.target.value)}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label>IDENTITY TAGLINE (HOMEPAGE SECTION 01)</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => updateField('tagline', e.target.value)}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label>SHORT BIO (HOMEPAGE IDENTITY INTRO)</label>
            <textarea
              rows="3"
              value={form.short_bio}
              onChange={(e) => updateField('short_bio', e.target.value)}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label>CAREER OBJECTIVE (ABOUT & CV)</label>
            <textarea
              rows="2"
              value={form.objective}
              onChange={(e) => updateField('objective', e.target.value)}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label>EXTENDED ABOUT STORY (/about PAGE)</label>
            <textarea
              rows="4"
              value={form.about_story}
              onChange={(e) => updateField('about_story', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div style={cardBoxStyle}>
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Hero Banner & Portrait Photos</h3>
        <div className="admin-form-grid">
          <div className="admin-field admin-field-full">
            <label className="admin-checkbox-label">
              <input
                type="checkbox"
                checked={Boolean(form.show_availability)}
                onChange={(e) => updateField('show_availability', e.target.checked)}
              />
              <span>SHOW AVAILABILITY STATUS PILL IN HERO</span>
            </label>
          </div>
          {form.show_availability && (
            <div className="admin-field admin-field-full">
              <label>AVAILABILITY STATUS TEXT</label>
              <input
                type="text"
                placeholder="e.g. Available for Art Direction & Commissions"
                value={form.availability_text || ''}
                onChange={(e) => updateField('availability_text', e.target.value)}
              />
            </div>
          )}
          <div className="admin-field admin-field-full">
            <label>HERO EYEBROW</label>
            <input
              type="text"
              value={form.hero_eyebrow}
              onChange={(e) => updateField('hero_eyebrow', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>HERO TITLE LINE 1</label>
            <input
              type="text"
              value={form.hero_title_line1}
              onChange={(e) => updateField('hero_title_line1', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>HERO TITLE LINE 2</label>
            <input
              type="text"
              value={form.hero_title_line2}
              onChange={(e) => updateField('hero_title_line2', e.target.value)}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label>HERO TITLE ACCENT LINE</label>
            <input
              type="text"
              value={form.hero_title_accent}
              onChange={(e) => updateField('hero_title_accent', e.target.value)}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label>HERO DESCRIPTION</label>
            <textarea
              rows="2"
              value={form.hero_description}
              onChange={(e) => updateField('hero_description', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>HERO BANNER IMAGE</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleImageUpload('hero_banner_url', e.target.files?.[0])}
            />
            {uploadingField === 'hero_banner_url' && <small style={{ color: '#3b82f6' }}>Optimizing & uploading…</small>}
            {form.hero_banner_url && (
              <img
                src={form.hero_banner_url}
                alt="Hero banner preview"
                style={{ marginTop: '0.5rem', maxHeight: '140px', borderRadius: '8px', objectFit: 'cover' }}
              />
            )}
          </div>
          <div className="admin-field">
            <label>PROFILE / CV PHOTO</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleImageUpload('profile_photo_url', e.target.files?.[0])}
            />
            {uploadingField === 'profile_photo_url' && <small style={{ color: '#3b82f6' }}>Optimizing & uploading…</small>}
            {form.profile_photo_url && (
              <img
                src={form.profile_photo_url}
                alt="Profile preview"
                style={{ marginTop: '0.5rem', maxHeight: '140px', borderRadius: '8px', objectFit: 'cover' }}
              />
            )}
          </div>
        </div>
      </div>

      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Identity Highlight Cards (Homepage 01)</h3>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => addArrayItem('identity_highlights', { label: 'Focus', value: '' })}
          >
            + Add Card
          </button>
        </div>
        {(form.identity_highlights || []).map((item, idx) => (
          <div key={idx} style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Label (e.g. Experience)"
              value={item.label}
              onChange={(e) => updateArrayItem('identity_highlights', idx, { label: e.target.value })}
              style={{ flex: 1, minWidth: '140px' }}
            />
            <input
              type="text"
              placeholder="Value (e.g. 8+ Years)"
              value={item.value}
              onChange={(e) => updateArrayItem('identity_highlights', idx, { value: e.target.value })}
              style={{ flex: 1, minWidth: '160px' }}
            />
            <button
              type="button"
              className="admin-danger-button"
              style={{ padding: '0.4rem 0.7rem' }}
              onClick={() => removeArrayItem('identity_highlights', idx)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div style={cardBoxStyle}>
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Contact Details & Social Links</h3>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label>PUBLIC EMAIL</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>PHONE / WHATSAPP</label>
            <input
              type="text"
              placeholder="+880 1..."
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>LOCATION</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>PORTFOLIO WEBSITE URL</label>
            <input
              type="url"
              placeholder="https://..."
              value={form.website_url}
              onChange={(e) => updateField('website_url', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>BEHANCE URL</label>
            <input
              type="url"
              value={form.socials?.behance || ''}
              onChange={(e) => updateSocial('behance', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>LINKEDIN URL</label>
            <input
              type="url"
              value={form.socials?.linkedin || ''}
              onChange={(e) => updateSocial('linkedin', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>INSTAGRAM URL</label>
            <input
              type="url"
              value={form.socials?.instagram || ''}
              onChange={(e) => updateSocial('instagram', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>YOUTUBE URL</label>
            <input
              type="url"
              value={form.socials?.youtube || ''}
              onChange={(e) => updateSocial('youtube', e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
