import { supabase } from './client';

export const DEFAULT_TERRITORIES = [
  {
    id: 'default-fine-arts',
    name: 'Fine Arts',
    slug: 'fine-arts',
    kicker: 'Artistic Practice',
    eyebrow: 'WATERCOLOR · SKETCH · DRAWING',
    description:
      'Selected personal works developed through observation, emotion, material exploration and visual interpretation.',
    categories: ['Watercolor', 'Sketch', 'Drawing', 'Mixed Media'],
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'default-professional-works',
    name: 'Professional Works',
    slug: 'professional-works',
    kicker: 'Art Direction & Strategy',
    eyebrow: 'ART DIRECTION · STRATEGY · COMMUNICATION',
    description:
      'Curated commercial work across campaigns, identity, advertising, experiences and digital communication.',
    categories: ['Press Ad', 'Campaign', 'Logo', 'Event', 'Digital', 'ATL', 'BTL', 'TTL'],
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'default-passion-works',
    name: 'Passion Works',
    slug: 'passion-works',
    kicker: 'Personal Exploration',
    eyebrow: 'PHOTOGRAPHY · PERFORMING ARTS · LITERATURE',
    description:
      'Creative activities beyond commissioned design—where photography, performance and literature become personal forms of expression.',
    categories: ['Photography', 'Performing Arts', 'Literature', 'Experimental Art'],
    sort_order: 3,
    is_active: true,
  },
];

const LEGACY_TERRITORY_ROUTES = {
  'fine-arts': '/fine-arts',
  'professional-works': '/professional-works',
  'passion-works': '/passion-works',
};

export function slugifyTerritory(name) {
  return (
    String(name || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') || `territory-${Date.now()}`
  );
}

/**
 * Resolve public URL for a territory while preserving legacy static territory URLs
 */
export function getTerritoryHref(territory) {
  const slug = typeof territory === 'string' ? territory : territory?.slug || slugifyTerritory(territory?.name);
  return LEGACY_TERRITORY_ROUTES[slug] || `/work/${slug}`;
}

/**
 * Fetch creative territories & their categories with fallback to defaults
 */
export async function fetchTerritories({ activeOnly = true } = {}, db = supabase) {
  try {
    let query = db
      .from('work_territories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (activeOnly) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return DEFAULT_TERRITORIES;
    }

    return data.map((t) => ({
      ...t,
      categories: Array.isArray(t.categories) ? t.categories : [],
    }));
  } catch (err) {
    console.warn('Using default territories fallback:', err?.message);
    return DEFAULT_TERRITORIES;
  }
}

export async function fetchTerritoryBySlug(slug, db = supabase) {
  const cleanSlug = String(slug || '').toLowerCase().trim();
  const list = await fetchTerritories({ activeOnly: true }, db);
  return list.find((t) => t.slug === cleanSlug || slugifyTerritory(t.name) === cleanSlug) || null;
}

export async function createTerritory(payload, db = supabase) {
  const name = String(payload.name || '').trim();
  if (!name) throw new Error('Territory name is required.');

  const slug = payload.slug ? slugifyTerritory(payload.slug) : slugifyTerritory(name);
  const categories = Array.isArray(payload.categories)
    ? payload.categories.map((c) => String(c).trim()).filter(Boolean)
    : [];

  const row = {
    name,
    slug,
    kicker: String(payload.kicker || 'Creative Territory').trim(),
    eyebrow: String(payload.eyebrow || name.toUpperCase()).trim(),
    description: String(payload.description || '').trim(),
    categories,
    sort_order: parseInt(payload.sort_order, 10) || 1,
    is_active: payload.is_active ?? true,
  };

  const { data, error } = await db
    .from('work_territories')
    .insert([row])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateTerritory(id, payload, db = supabase) {
  const patch = {
    updated_at: new Date().toISOString(),
  };

  if (payload.name !== undefined) patch.name = String(payload.name).trim();
  if (payload.slug !== undefined) patch.slug = slugifyTerritory(payload.slug);
  if (payload.kicker !== undefined) patch.kicker = String(payload.kicker).trim();
  if (payload.eyebrow !== undefined) patch.eyebrow = String(payload.eyebrow).trim();
  if (payload.description !== undefined) patch.description = String(payload.description).trim();
  if (payload.categories !== undefined) {
    patch.categories = Array.isArray(payload.categories)
      ? Array.from(new Set(payload.categories.map((c) => String(c).trim()).filter(Boolean)))
      : [];
  }
  if (payload.sort_order !== undefined) patch.sort_order = parseInt(payload.sort_order, 10) || 1;
  if (payload.is_active !== undefined) patch.is_active = Boolean(payload.is_active);

  const { data, error } = await db
    .from('work_territories')
    .update(patch)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteTerritory(id, db = supabase) {
  const { error } = await db
    .from('work_territories')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
}
