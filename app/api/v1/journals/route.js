import { supabase } from '@/lib/supabase/client';
import { successResponse, errorResponse, requireAdmin } from '@/lib/api-helpers';
import { buildJournalPayload, executeWithSchemaFallback } from '@/lib/supabase/schema-utils';

const JOURNAL_LIST_COLUMNS =
  'id, title, slug, category, status, excerpt, cover_image, is_featured, published_at, created_at';

/**
 * GET /api/v1/journals
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const status = searchParams.get('status') || 'published';
    const includeContent = searchParams.get('includeContent') === 'true';
    const limit = Math.min(parseInt(searchParams.get('limit'), 10) || 60, 200);
    const offset = Math.max(parseInt(searchParams.get('offset'), 10) || 0, 0);

    let db = supabase;
    if (status !== 'published') {
      const auth = await requireAdmin(request);
      if (auth.error) return auth.error;
      db = auth.supabase;
    }

    let query = db
      .from('journal_posts')
      .select(includeContent ? '*' : JOURNAL_LIST_COLUMNS)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) {
      return errorResponse('Failed to fetch journals', 500, error.message);
    }

    return successResponse(data || [], { count: data?.length || 0 });
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * POST /api/v1/journals
 */
export async function POST(request) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const body = await request.json();

    if (!body.title) {
      return errorResponse('Journal title is required', 400);
    }

    const newPost = buildJournalPayload(body);

    const { data, error } = await executeWithSchemaFallback(
      auth.supabase,
      'journal_posts',
      newPost
    );

    if (error) {
      return errorResponse('Failed to create journal post', 500, error.message);
    }

    return successResponse(data, null, 201, 'Journal post created successfully');
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}
