import { supabase } from './client';
import {
  uploadPortfolioImage,
  deletePortfolioAssets,
  extractInlineStoragePaths,
} from './storage';
import { buildJournalPayload, executeWithUniqueSlug } from './schema-utils';

const JOURNAL_LIST_COLUMNS =
  'id, title, slug, category, status, excerpt, cover_image, is_featured, published_at, created_at';

/**
 * Fetch journal posts (excludes heavy HTML content on public grid listings by default)
 */
export async function fetchJournals({
  category = 'all',
  status = 'published',
  includeContent = false,
  limit = 60,
  offset = 0,
} = {}) {
  const selectCols = includeContent ? '*' : JOURNAL_LIST_COLUMNS;
  let query = supabase
    .from('journal_posts')
    .select(selectCols)
    .order('created_at', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  if (category && category !== 'all') {
    query = query.eq('category', category);
  }

  if (limit > 0) {
    query = query.range(offset, offset + limit - 1);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching journal posts:', error);
    return [];
  }
  return data || [];
}

/**
 * Fetch single journal post by slug or UUID
 */
export async function fetchJournalBySlug(slugOrId) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);
  let query = supabase.from('journal_posts').select('*');
  query = isUuid ? query.eq('id', slugOrId) : query.eq('slug', slugOrId);

  const { data, error } = await query.single();

  if (error) {
    console.error(`Error fetching journal ${slugOrId}:`, error);
    throw error;
  }
  return data;
}

/**
 * Create a new journal post
 */
export async function createJournal(payload) {
  const cleanPayload = buildJournalPayload(payload);
  const { data, error } = await executeWithUniqueSlug(supabase, 'journal_posts', cleanPayload);

  if (error) {
    const msg = error?.message || 'Could not create journal post.';
    console.error('Error creating journal post:', msg, error);
    throw new Error(msg);
  }
  return data;
}

/**
 * Update a journal post
 */
export async function updateJournal(id, payload) {
  const cleanPayload = buildJournalPayload(payload);
  const { data, error } = await executeWithUniqueSlug(
    supabase,
    'journal_posts',
    cleanPayload,
    { matchColumn: 'id', matchValue: id }
  );

  if (error) {
    const msg = error?.message || 'Could not update journal post.';
    console.error(`Error updating journal post ${id}:`, msg, error);
    throw new Error(msg);
  }
  return data;
}

/**
 * Delete a journal post and clean up its Storage cover and inline images
 */
export async function deleteJournal(id) {
  const { data: existing } = await supabase
    .from('journal_posts')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabase
    .from('journal_posts')
    .delete()
    .eq('id', id);

  if (error) {
    console.error(`Error deleting journal post ${id}:`, error);
    throw error;
  }

  if (existing) {
    const inlinePaths = extractInlineStoragePaths(existing.content);
    await deletePortfolioAssets([
      existing.cover_image,
      existing.cover_image_url,
      ...inlinePaths,
    ]);
  }
  return true;
}

/**
 * Validate, optimize, and upload journal cover image to Supabase Storage (no Base64 fallback)
 */
export async function uploadJournalAsset(file, folder = 'journal-covers') {
  return uploadPortfolioImage(file, folder);
}
