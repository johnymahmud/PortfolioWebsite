import { supabase } from './client';
import { executeWithSchemaFallback } from './schema-utils';

export const DEFAULT_DESIGN_TOKENS = {
  use_custom_colors: false,
  bg_color: '#0a0a0a',
  surface_color: '#111111',
  surface_soft_color: '#171717',
  heading_color: '#ffffff',
  text_color: '#f3f1eb',
  body_color: '#d4d4d8',
  muted_color: '#9a9994',
  line_color: '#2a2a2a',
  accent_color: '#ff3b30',
  hover_color: '#ffffff',
  hover_bg: 'rgba(255, 255, 255, 0.06)',
  button_bg: '#f3f1eb',
  button_text: '#0a0a0a',
  button_hover_bg: '#ffffff',
  button_hover_text: '#0a0a0a',
  nav_font_size: 13.5,
  eyebrow_font_size: 13,
  section_label_size: 12,
  meta_font_size: 12.5,
  body_font_size: 16,
  heading_scale: 1,
  heading_weight: 500,
  body_weight: 400,
};

export const THEME_PRESETS = [
  {
    id: 'editorial-dark',
    label: 'Editorial Dark (Default)',
    description: 'Deep gallery obsidian with warm ivory typography.',
  },
  {
    id: 'warm-obsidian',
    label: 'Warm Charcoal Studio',
    description: 'Smoky warm charcoal surfaces with amber-stone contrast.',
  },
  {
    id: 'gallery-light',
    label: 'Minimal Gallery Light',
    description: 'Museum paper off-white canvas with crisp ink contrast.',
  },
];

export const FONT_PRESETS = [
  {
    id: 'manrope-unified',
    label: 'Manrope Unified (Default — Single Variable Font)',
    description: 'Clean geometric single variable font across headings, metadata & body copy (weight + scale contrast only).',
  },
  {
    id: 'plus-jakarta-unified',
    label: 'Plus Jakarta Sans Unified (Single Variable Font)',
    description: 'Modern editorial studio grotesk with crisp geometric curves across all weights.',
  },
  {
    id: 'inter-unified',
    label: 'Inter Unified (Single Variable Font)',
    description: 'Swiss-style neutral international typography for ultra-clean readability.',
  },
  {
    id: 'dm-sans-unified',
    label: 'DM Sans Unified (Single Variable Font)',
    description: 'Minimalist warm-tech single font family with friendly geometric proportions.',
  },
  {
    id: 'serif-editorial-pair',
    label: 'Editorial Serif Pair (Playfair + Manrope)',
    description: 'Optional fine-art contrast: serif display headings paired with Manrope body & labels.',
  },
];

export const DEFAULT_SITE_PROFILE = {
  id: 'default',
  brand_name: 'Shah Mahmud',
  full_name: 'Shah Mahmud',
  headline_role: 'Fine Artist · Art Director · Creative Strategist',
  tagline: 'Beyond creating visuals, I create meaning.',
  short_bio:
    'I believe every visual should communicate before it decorates. My work combines artistic sensitivity with strategic thinking, transforming ideas into meaningful visual experiences across fine arts, branding, advertising and digital communication.',
  objective:
    'Seeking creative leadership, art direction, and multidisciplinary visual design collaborations where artistic sensitivity meets strategic brand communication.',
  about_story:
    'Rooted in fine arts observation and refined through years of commercial advertising leadership, my practice bridges traditional artistic craft with modern brand strategy.',
  email: 'johnymahmud@gmail.com',
  phone: '',
  location: 'Bangladesh',
  website_url: '',
  hero_eyebrow: 'FINE ARTIST · ART DIRECTOR · CREATIVE STRATEGIST',
  hero_title_line1: 'Art begins',
  hero_title_line2: 'with freedom.',
  hero_title_accent: 'Design gives it direction.',
  hero_description:
    'I create visual ideas rooted in art, culture, communication and creative strategy—across fine arts, advertising and emerging media.',
  hero_banner_url: '/assets/images/johnymahmud.jpg',
  profile_photo_url: '/assets/images/johnymahmud.jpg',
  custom_cv_pdf_url: '',
  theme_preset: 'editorial-dark',
  font_preset: 'manrope-unified',
  show_availability: false,
  availability_text: 'Available for Art Direction & Commissions',
  design_tokens: { ...DEFAULT_DESIGN_TOKENS },
  socials: {
    behance: 'https://www.behance.net/shahmahmud',
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
    youtube: '',
  },
  identity_highlights: [
    { label: 'Profession', value: 'Fine Artist' },
    { label: 'Role', value: 'Art Director' },
    { label: 'Focus', value: 'Creative Strategist' },
    { label: 'Experience', value: '8+ Years' },
    { label: 'Expertise', value: 'Creative Leadership' },
    { label: 'Speciality', value: 'Visual Communication' },
  ],
  experiences: [
    {
      id: 'exp-1',
      period: 'Present',
      role: 'Art Director & Creative Strategist',
      organization: 'Independent & Agency Leadership',
      location: 'Bangladesh',
      description:
        'Leading visual direction, creative thinking and meaningful brand experiences across ATL, BTL, and digital campaigns.',
      is_featured_home: true,
    },
    {
      id: 'exp-2',
      period: '2020',
      role: 'Senior Visual Creative',
      organization: 'Creative Communications',
      location: 'Bangladesh',
      description:
        'Developing integrated campaigns, visual systems and cross-platform creative communication.',
      is_featured_home: true,
    },
    {
      id: 'exp-3',
      period: '2017',
      role: 'Graphic Designer',
      organization: 'Visual Design Studio',
      location: 'Bangladesh',
      description:
        'Building a professional foundation in visual communication, branding and advertising design.',
      is_featured_home: true,
    },
  ],
  education: [
    {
      id: 'edu-1',
      year: 'Fine Arts & Visual Studies',
      degree: 'Bachelor / Specialization in Fine Arts & Visual Communication',
      institution: 'Academic Art & Design Training',
      details: 'Focused on watercolor, drawing, composition, art history, and visual storytelling.',
    },
  ],
  skills: [
    {
      id: 'sk-1',
      category: 'Art Direction & Strategy',
      items: ['Creative Direction', 'Campaign Ideation', 'Brand Identity', 'Visual Storytelling', 'ATL / BTL / TTL'],
    },
    {
      id: 'sk-2',
      category: 'Fine Arts & Craft',
      items: ['Watercolor', 'Sketch & Drawing', 'Mixed Media', 'Editorial Illustration', 'Composition'],
    },
    {
      id: 'sk-3',
      category: 'Design & Digital Tools',
      items: ['Adobe Photoshop', 'Adobe Illustrator', 'Adobe InDesign', 'Figma', 'Generative AI Workflows'],
    },
  ],
  recognitions: [
    {
      id: 'rec-1',
      type: 'Awards',
      title: 'Creative achievements and professional recognition.',
      issuer: 'Advertising & Design',
      year: '',
    },
    {
      id: 'rec-2',
      type: 'Exhibitions',
      title: 'Selected fine arts exhibitions and visual showcases.',
      issuer: 'Fine Arts',
      year: '',
    },
    {
      id: 'rec-3',
      type: 'Publications',
      title: 'Featured creative work, writing and published contributions.',
      issuer: 'Press & Editorial',
      year: '',
    },
    {
      id: 'rec-4',
      type: 'Certifications',
      title: 'Professional development, workshops and training.',
      issuer: 'Creative Leadership',
      year: '',
    },
  ],
  languages: [
    { name: 'Bengali', proficiency: 'Native / Bilingual' },
    { name: 'English', proficiency: 'Professional Working Proficiency' },
  ],
};

/**
 * Merge DB row safely with DEFAULT_SITE_PROFILE so missing fields never crash UI
 */
export function normalizeSiteProfile(row) {
  if (!row || typeof row !== 'object') return { ...DEFAULT_SITE_PROFILE };

  return {
    ...DEFAULT_SITE_PROFILE,
    ...row,
    theme_preset: row.theme_preset || DEFAULT_SITE_PROFILE.theme_preset,
    font_preset: row.font_preset || DEFAULT_SITE_PROFILE.font_preset,
    show_availability: Boolean(row.show_availability),
    availability_text:
      row.availability_text || DEFAULT_SITE_PROFILE.availability_text,
    design_tokens: {
      ...DEFAULT_DESIGN_TOKENS,
      ...(row.design_tokens && typeof row.design_tokens === 'object' ? row.design_tokens : {}),
    },
    socials: {
      ...DEFAULT_SITE_PROFILE.socials,
      ...(row.socials && typeof row.socials === 'object' ? row.socials : {}),
    },
    identity_highlights: Array.isArray(row.identity_highlights) && row.identity_highlights.length > 0
      ? row.identity_highlights
      : DEFAULT_SITE_PROFILE.identity_highlights,
    experiences: Array.isArray(row.experiences) ? row.experiences : DEFAULT_SITE_PROFILE.experiences,
    education: Array.isArray(row.education) ? row.education : DEFAULT_SITE_PROFILE.education,
    skills: Array.isArray(row.skills) ? row.skills : DEFAULT_SITE_PROFILE.skills,
    recognitions: Array.isArray(row.recognitions) ? row.recognitions : DEFAULT_SITE_PROFILE.recognitions,
    languages: Array.isArray(row.languages) ? row.languages : DEFAULT_SITE_PROFILE.languages,
  };
}

/**
 * Fetch active site profile from Supabase with graceful fallback
 */
export async function fetchSiteProfile(db = supabase) {
  try {
    const { data, error } = await db
      .from('site_profile')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    if (error || !data) {
      return { ...DEFAULT_SITE_PROFILE };
    }
    return normalizeSiteProfile(data);
  } catch (err) {
    console.warn('Using default profile fallback:', err?.message);
    return { ...DEFAULT_SITE_PROFILE };
  }
}

/**
 * Save site profile from authenticated Admin Studio
 */
export async function saveSiteProfile(payload, db = supabase) {
  const cleanPayload = {
    ...normalizeSiteProfile(payload),
    id: 'default',
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await executeWithSchemaFallback(
    db,
    'site_profile',
    cleanPayload,
    { upsertOnConflict: 'id' }
  );

  if (error) {
    throw error;
  }

  return normalizeSiteProfile(data);
}
