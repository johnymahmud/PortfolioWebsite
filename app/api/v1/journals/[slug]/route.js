import { supabase } from '@/lib/supabase/client';
import { successResponse, errorResponse, requireAdmin } from '@/lib/api-helpers';
import { buildJournalPayload, executeWithSchemaFallback } from '@/lib/supabase/schema-utils';
import { deletePortfolioAssets, extractInlineStoragePaths } from '@/lib/supabase/storage';

/**
 * GET /api/v1/journals/[slug]
 */
export async function GET(request, { params }) {
  try {
    const { slug } = await params;

    let query = supabase.from('journal_posts').select('*');

    // Check if slug is a UUID ID or text slug
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    if (isUuid) {
      query = query.eq('id', slug);
    } else {
      query = query.eq('slug', slug);
    }

    const { data, error } = await query.single();

    if (error || !data) {
      return errorResponse('Journal essay not found', 404, error?.message);
    }

    return successResponse(data);
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * PUT /api/v1/journals/[slug]
 */
export async function PUT(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const { slug } = await params;
    const body = await request.json();

    const payload = {
      ...buildJournalPayload({ ...body, slug: body.slug || slug }),
      updated_at: new Date().toISOString(),
    };

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    const { data, error } = await executeWithSchemaFallback(
      auth.supabase,
      'journal_posts',
      payload,
      { matchColumn: isUuid ? 'id' : 'slug', matchValue: slug }
    );

    if (error) {
      return errorResponse('Failed to update journal', 500, error.message);
    }

    return successResponse(data, null, 200, 'Journal updated successfully');
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * PATCH /api/v1/journals/[slug]
 * Partial update (e.g. status='published', is_featured=true)
 */
export async function PATCH(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const { slug } = await params;
    const body = await request.json();

    const patchPayload = buildJournalPayload(body, { isPatch: true });

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    const { data, error } = await executeWithSchemaFallback(
      auth.supabase,
      'journal_posts',
      patchPayload,
      { matchColumn: isUuid ? 'id' : 'slug', matchValue: slug }
    );

    if (error) {
      return errorResponse('Failed to patch journal', 500, error.message);
    }

    return successResponse(data, null, 200, 'Journal patched successfully');
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * DELETE /api/v1/journals/[slug]
 */
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const { slug } = await params;

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    const matchCol = isUuid ? 'id' : 'slug';

    const { data: existing } = await auth.supabase
      .from('journal_posts')
      .select('*')
      .eq(matchCol, slug)
      .maybeSingle();

    const { error } = await auth.supabase
      .from('journal_posts')
      .delete()
      .eq(matchCol, slug);

    if (error) {
      return errorResponse('Failed to delete journal post', 500, error.message);
    }

    if (existing) {
      const inlinePaths = extractInlineStoragePaths(existing.content);
      await deletePortfolioAssets([
        existing.cover_image,
        existing.cover_image_url,
        ...inlinePaths,
      ]);
    }

    return successResponse({ slug }, null, 200, 'Journal deleted successfully');
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}
