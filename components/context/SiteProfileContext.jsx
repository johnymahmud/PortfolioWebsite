'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { DEFAULT_DESIGN_TOKENS, DEFAULT_SITE_PROFILE, fetchSiteProfile } from '@/lib/supabase/profile';

const SiteProfileContext = createContext({
  profile: DEFAULT_SITE_PROFILE,
  loading: false,
  refreshProfile: async () => {},
});

const COLOR_STYLE_VARS = [
  '--bg',
  '--surface',
  '--surface-soft',
  '--heading-color',
  '--text',
  '--body-color',
  '--muted',
  '--line',
  '--accent',
  '--hover-color',
  '--hover-bg',
  '--button-bg',
  '--button-text',
  '--button-hover-bg',
  '--button-hover-text',
];

const CUSTOM_STYLE_VARS = [
  ...COLOR_STYLE_VARS,
  '--nav-font-size',
  '--eyebrow-font-size',
  '--section-label-size',
  '--meta-font-size',
  '--body-font-size',
  '--heading-scale',
  '--heading-weight',
  '--body-weight',
];

export function SiteProfileProvider({ children }) {
  const [profile, setProfile] = useState(DEFAULT_SITE_PROFILE);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  const refreshProfile = async () => {
    try {
      const data = await fetchSiteProfile();
      if (data) setProfile(data);
    } catch (err) {
      console.warn('Profile load fallback:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  // Apply curated public theme, font presets, and CMS design tokens (never override /admin dark studio)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (pathname?.startsWith('/admin')) {
      root.removeAttribute('data-theme');
      root.removeAttribute('data-font');
      CUSTOM_STYLE_VARS.forEach((v) => root.style.removeProperty(v));
      return;
    }

    root.setAttribute('data-theme', profile.theme_preset || 'editorial-dark');
    root.setAttribute('data-font', profile.font_preset || 'manrope-unified');

    const tokens = { ...DEFAULT_DESIGN_TOKENS, ...(profile.design_tokens || {}) };
    root.style.setProperty('--nav-font-size', `${tokens.nav_font_size}px`);
    root.style.setProperty('--eyebrow-font-size', `${tokens.eyebrow_font_size}px`);
    root.style.setProperty('--section-label-size', `${tokens.section_label_size}px`);
    root.style.setProperty('--meta-font-size', `${tokens.meta_font_size}px`);
    root.style.setProperty('--body-font-size', `${tokens.body_font_size}px`);
    root.style.setProperty('--heading-scale', String(tokens.heading_scale ?? 1));
    root.style.setProperty('--heading-weight', String(tokens.heading_weight ?? 500));
    root.style.setProperty('--body-weight', String(tokens.body_weight ?? 400));

    if (tokens.use_custom_colors) {
      root.style.setProperty('--bg', tokens.bg_color);
      root.style.setProperty('--surface', tokens.surface_color);
      root.style.setProperty('--surface-soft', tokens.surface_soft_color);
      root.style.setProperty('--heading-color', tokens.heading_color || '#ffffff');
      root.style.setProperty('--text', tokens.text_color);
      root.style.setProperty('--body-color', tokens.body_color || '#d4d4d8');
      root.style.setProperty('--muted', tokens.muted_color);
      root.style.setProperty('--line', tokens.line_color);
      root.style.setProperty('--accent', tokens.accent_color);
      root.style.setProperty('--hover-color', tokens.hover_color);
      root.style.setProperty('--hover-bg', tokens.hover_bg);
      root.style.setProperty('--button-bg', tokens.button_bg);
      root.style.setProperty('--button-text', tokens.button_text);
      root.style.setProperty('--button-hover-bg', tokens.button_hover_bg);
      root.style.setProperty('--button-hover-text', tokens.button_hover_text);
    } else {
      COLOR_STYLE_VARS.forEach((v) => root.style.removeProperty(v));
    }

    if (profile.full_name) {
      document.title = `${profile.full_name} — ${profile.headline_role || 'Portfolio'}`;
    }
  }, [
    profile.theme_preset,
    profile.font_preset,
    profile.design_tokens,
    profile.full_name,
    profile.headline_role,
    pathname,
  ]);

  return (
    <SiteProfileContext.Provider value={{ profile, loading, refreshProfile }}>
      {children}
    </SiteProfileContext.Provider>
  );
}

export function useSiteProfile() {
  return useContext(SiteProfileContext);
}
