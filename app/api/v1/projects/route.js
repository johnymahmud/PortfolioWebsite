import { supabase } from '@/lib/supabase/client';
import { successResponse, errorResponse, requireAdmin } from '@/lib/api-helpers';
import { buildProjectPayload, executeWithSchemaFallback } from '@/lib/supabase/schema-utils';

/**
 * GET /api/v1/projects
 * Query projects with filters and pagination
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const territory = searchParams.get('territory');
    const featured = searchParams.get('featured');
    const publishedOnly = searchParams.get('publishedOnly') !== 'false';
    const limit = Math.min(parseInt(searchParams.get('limit'), 10) || 60, 200);
    const offset = Math.max(parseInt(searchParams.get('offset'), 10) || 0, 0);

    let db = supabase;
    if (!publishedOnly) {
      const auth = await requireAdmin(request);
      if (auth.error) return auth.error;
      db = auth.supabase;
    }

    let query = db
      .from('projects')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (publishedOnly) {
      query = query.eq('is_published', true);
    }

    if (featured === 'true') {
      query = query.eq('is_featured', true);
    }

    if (territory && territory !== 'all') {
      query = query.ilike('work_type', `%${territory}%`);
    }

    const { data, error } = await query;

    if (error) {
      return errorResponse('Failed to fetch projects', 500, error.message);
    }

    return successResponse(data || [], { count: data?.length || 0 });
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * POST /api/v1/projects
 * Create a new project
 */
export async function POST(request) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const body = await request.json();

    if (!body.title) {
      return errorResponse('Project title is required', 400);
    }

    const newProject = buildProjectPayload(body);

    const { data, error } = await executeWithSchemaFallback(
      auth.supabase,
      'projects',
      newProject
    );

    if (error) {
      return errorResponse('Failed to create project', 500, error.message);
    }

    return successResponse(data, null, 201, 'Project created successfully');
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}
