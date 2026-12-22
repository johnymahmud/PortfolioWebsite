import { supabase } from './client';
import { uploadPortfolioImage, deletePortfolioAssets, extractInlineStoragePaths } from './storage';
import { buildProjectPayload, executeWithUniqueSlug } from './schema-utils';
import { normalizeGalleryImages } from '../media-url';

export const TERRITORY_OPTIONS = [
  { label: 'All Territories', value: 'all' },
  { label: 'ATL (Above The Line)', value: 'ATL' },
  { label: 'BTL & TTL', value: 'BTL/TTL' },
  { label: 'Fine Arts', value: 'Fine Arts' },
  { label: 'Passion Works', value: 'Passion Works' },
  { label: 'Professional Works', value: 'Professional Works' },
];

/**
 * Fetch published projects or filter by territory with optional pagination
 */
export async function fetchProjects({
  territory = 'all',
  featuredOnly = false,
  isPublishedOnly = true,
  limit = 60,
  offset = 0,
} = {}) {
  let query = supabase
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (isPublishedOnly) {
    query = query.eq('is_published', true);
  }

  if (featuredOnly) {
    query = query.eq('is_featured', true);
  }

  if (territory && territory !== 'all') {
    query = query.ilike('work_type', `%${territory}%`);
  }

  if (limit > 0) {
    query = query.range(offset, offset + limit - 1);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching projects:', error);
    throw error;
  }
  return data || [];
}

/**
 * Fetch single project by ID
 */
export async function fetchProjectById(id) {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error(`Error fetching project ${id}:`, error);
    throw error;
  }
  return data;
}

/**
 * Resilient project saver that auto-generates slug and adapts to Supabase table schema
 */
export async function saveProjectPayload(id, rawPayload) {
  const cleanPayload = buildProjectPayload(rawPayload);
  const { data, error } = await executeWithUniqueSlug(
    supabase,
    'projects',
    cleanPayload,
    id ? { matchColumn: 'id', matchValue: id } : {}
  );

  if (error) {
    const msg = error?.message || 'Could not save project.';
    console.error('Error saving project:', msg, error);
    throw new Error(msg);
  }
  return data || null;
}

/**
 * Create a new project entry
 */
export async function createProject(projectPayload) {
  return saveProjectPayload(null, projectPayload);
}

/**
 * Update an existing project
 */
export async function updateProject(id, projectPayload) {
  return saveProjectPayload(id, projectPayload);
}

/**
 * Delete a project by ID and clean up its Supabase Storage cover image
 */
export async function deleteProject(id) {
  const { data: existing } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id);

  if (error) {
    console.error(`Error deleting project ${id}:`, error);
    throw error;
  }

  if (existing) {
    const inlinePaths = [
      ...extractInlineStoragePaths(existing.full_description),
      ...extractInlineStoragePaths(existing.full_content),
    ];
    const galleryUrls = normalizeGalleryImages(existing.gallery_images).map((item) => item.url);
    await deletePortfolioAssets([
      existing.image_url,
      existing.cover_image_url,
      ...galleryUrls,
      ...inlinePaths,
    ]);
  }
  return true;
}

/**
 * Validate, optimize, and upload project image to Supabase Storage (no Base64 fallback)
 */
export async function uploadProjectAsset(file, pathPrefix = 'project-covers') {
  return uploadPortfolioImage(file, pathPrefix);
}
