'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getAdminAuthHeaders } from '@/lib/supabase/client';
import { DEFAULT_DESIGN_TOKENS, DEFAULT_SITE_PROFILE, normalizeSiteProfile } from '@/lib/supabase/profile';
import { uploadPortfolioImage, uploadPortfolioDocument } from '@/lib/supabase/storage';
import { useSiteProfile } from '@/components/context/SiteProfileContext';
import IdentityHeroSection from './IdentityHeroSection';
import CareerCvSection from './CareerCvSection';
import ThemeAppearanceSection from './ThemeAppearanceSection';
import AccountSecuritySection from './AccountSecuritySection';

const SECTION_COMPONENTS = {
  identity: IdentityHeroSection,
  career: CareerCvSection,
  appearance: ThemeAppearanceSection,
  security: AccountSecuritySection,
};

export default function ProfileSectionShell({
  section = 'identity',
  initialProfile,
  territories = [],
  adminEmail,
  onProfileSaved,
  onBlueprintImported,
  onOpenPasswordModal,
  onLogout,
}) {
  const [form, setForm] = useState(() => normalizeSiteProfile(initialProfile || DEFAULT_SITE_PROFILE));
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const { refreshProfile } = useSiteProfile();

  useEffect(() => {
    if (initialProfile) {
      setForm(normalizeSiteProfile(initialProfile));
    }
  }, [initialProfile]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateSocial = (key, value) => {
    setForm((prev) => ({
      ...prev,
      socials: { ...(prev.socials || {}), [key]: value },
    }));
  };

  const updateDesignToken = (key, value) => {
    setForm((prev) => ({
      ...prev,
      design_tokens: {
        ...DEFAULT_DESIGN_TOKENS,
        ...(prev.design_tokens || {}),
        [key]: value,
      },
    }));
  };

  const resetDesignTokens = (mode) => {
    setForm((prev) => {
      const current = { ...DEFAULT_DESIGN_TOKENS, ...(prev.design_tokens || {}) };
      if (mode === 'all') {
        return {
          ...prev,
          theme_preset: DEFAULT_SITE_PROFILE.theme_preset,
          font_preset: DEFAULT_SITE_PROFILE.font_preset,
          design_tokens: { ...DEFAULT_DESIGN_TOKENS },
        };
      }
      if (mode === 'fonts') {
        return {
          ...prev,
          design_tokens: {
            ...current,
            nav_font_size: DEFAULT_DESIGN_TOKENS.nav_font_size,
            eyebrow_font_size: DEFAULT_DESIGN_TOKENS.eyebrow_font_size,
            section_label_size: DEFAULT_DESIGN_TOKENS.section_label_size,
            meta_font_size: DEFAULT_DESIGN_TOKENS.meta_font_size,
            body_font_size: DEFAULT_DESIGN_TOKENS.body_font_size,
            heading_scale: DEFAULT_DESIGN_TOKENS.heading_scale,
            heading_weight: DEFAULT_DESIGN_TOKENS.heading_weight,
            body_weight: DEFAULT_DESIGN_TOKENS.body_weight,
          },
        };
      }
      return {
        ...prev,
        design_tokens: {
          ...current,
          use_custom_colors: false,
          bg_color: DEFAULT_DESIGN_TOKENS.bg_color,
          surface_color: DEFAULT_DESIGN_TOKENS.surface_color,
          surface_soft_color: DEFAULT_DESIGN_TOKENS.surface_soft_color,
          heading_color: DEFAULT_DESIGN_TOKENS.heading_color,
          text_color: DEFAULT_DESIGN_TOKENS.text_color,
          body_color: DEFAULT_DESIGN_TOKENS.body_color,
          muted_color: DEFAULT_DESIGN_TOKENS.muted_color,
          line_color: DEFAULT_DESIGN_TOKENS.line_color,
          accent_color: DEFAULT_DESIGN_TOKENS.accent_color,
          hover_color: DEFAULT_DESIGN_TOKENS.hover_color,
          hover_bg: DEFAULT_DESIGN_TOKENS.hover_bg,
          button_bg: DEFAULT_DESIGN_TOKENS.button_bg,
          button_text: DEFAULT_DESIGN_TOKENS.button_text,
          button_hover_bg: DEFAULT_DESIGN_TOKENS.button_hover_bg,
          button_hover_text: DEFAULT_DESIGN_TOKENS.button_hover_text,
        },
      };
    });
  };

  const updateArrayItem = (arrayKey, idx, patch) => {
    setForm((prev) => {
      const list = [...(prev[arrayKey] || [])];
      list[idx] = { ...list[idx], ...patch };
      return { ...prev, [arrayKey]: list };
    });
  };

  const addArrayItem = (arrayKey, template) => {
    setForm((prev) => ({
      ...prev,
      [arrayKey]: [...(prev[arrayKey] || []), template],
    }));
  };

  const removeArrayItem = (arrayKey, idx) => {
    setForm((prev) => ({
      ...prev,
      [arrayKey]: (prev[arrayKey] || []).filter((_, i) => i !== idx),
    }));
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;
    setUploadingField(field);
    setStatusMsg('');
    try {
      const publicUrl = await uploadPortfolioImage(file, 'profile');
      updateField(field, publicUrl);
      setStatusMsg('Image uploaded & optimized! Click "Save Changes" to publish.');
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setUploadingField('');
    }
  };

  const handlePdfUpload = async (file) => {
    if (!file) return;
    setUploadingField('custom_cv_pdf_url');
    setStatusMsg('');
    try {
      const publicUrl = await uploadPortfolioDocument(file, 'cv');
      updateField('custom_cv_pdf_url', publicUrl);
      setStatusMsg('Custom CV PDF uploaded! Click "Save Changes" to apply.');
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setUploadingField('');
    }
  };

  const handleSaveProfile = async (e, overridePayload = null) => {
    if (e?.preventDefault) e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      const headers = await getAdminAuthHeaders();
      const payloadToSave = overridePayload || form;
      const res = await fetch('/api/v1/profile', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadToSave),
      });
      const json = await res.json();
      if (!json.success) {
        throw new Error(json.message || 'Could not save profile.');
      }
      setForm(normalizeSiteProfile(json.data));
      setStatusMsg('Changes saved and published successfully!');
      await refreshProfile();
      if (onProfileSaved) onProfileSaved(json.data);
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleExportBlueprint = () => {
    const blueprint = {
      schemaVersion: '3.1',
      exportedAt: new Date().toISOString(),
      profile: form,
      territories,
    };
    const blob = new Blob([JSON.stringify(blueprint, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-blueprint-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Site Blueprint JSON downloaded!');
  };

  const handleImportBlueprint = async (file) => {
    if (!file) return;
    setStatusMsg('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed?.profile || typeof parsed.profile !== 'object') {
        throw new Error('Invalid blueprint file: missing "profile" object.');
      }
      const nextProfile = normalizeSiteProfile(parsed.profile);
      setForm(nextProfile);
      await handleSaveProfile(null, nextProfile);
      if (onBlueprintImported) onBlueprintImported(parsed);
      setStatusMsg('Blueprint imported & saved! Review Identity/Career/Theme sections anytime.');
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    }
  };

  const ActiveSection = SECTION_COMPONENTS[section] || IdentityHeroSection;

  const cardBoxStyle = {
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px',
    padding: '1.25rem',
    background: 'rgba(255,255,255,0.025)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  };

  return (
    <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <Link
          href="/cv"
          target="_blank"
          rel="noopener noreferrer"
          className="admin-secondary-button"
          style={{ textDecoration: 'none' }}
        >
          Preview Live CV ↗
        </Link>
        {section !== 'security' && (
          <button type="submit" className="admin-primary-button" disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        )}
      </div>

      {statusMsg && (
        <p
          style={{
            margin: 0,
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            background: statusMsg.startsWith('Error') ? 'rgba(248,113,113,0.12)' : 'rgba(74,222,128,0.12)',
            color: statusMsg.startsWith('Error') ? '#f87171' : '#4ade80',
            fontSize: '0.9rem',
          }}
        >
          {statusMsg}
        </p>
      )}

      <ActiveSection
        form={form}
        cardBoxStyle={cardBoxStyle}
        uploadingField={uploadingField}
        updateField={updateField}
        updateSocial={updateSocial}
        updateDesignToken={updateDesignToken}
        resetDesignTokens={resetDesignTokens}
        updateArrayItem={updateArrayItem}
        addArrayItem={addArrayItem}
        removeArrayItem={removeArrayItem}
        handleImageUpload={handleImageUpload}
        handlePdfUpload={handlePdfUpload}
        adminEmail={adminEmail}
        onOpenPasswordModal={onOpenPasswordModal}
        onLogout={onLogout}
        onExportBlueprint={handleExportBlueprint}
        onImportBlueprint={handleImportBlueprint}
      />
    </form>
  );
}
