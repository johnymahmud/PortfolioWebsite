import { supabase } from '@/lib/supabase/client';
import { successResponse, errorResponse, requireAdmin } from '@/lib/api-helpers';
import { buildProjectPayload, executeWithSchemaFallback } from '@/lib/supabase/schema-utils';
import { deletePortfolioAssets, extractInlineStoragePaths } from '@/lib/supabase/storage';

/**
 * GET /api/v1/projects/[id]
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return errorResponse('Project not found', 404, error?.message);
    }

    return successResponse(data);
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * PUT /api/v1/projects/[id]
 * Complete project replacement/update
 */
export async function PUT(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const { id } = await params;
    const body = await request.json();

    if (!body.title) {
      return errorResponse('Project title is required for full update', 400);
    }

    const payload = {
      ...buildProjectPayload(body),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await executeWithSchemaFallback(
      auth.supabase,
      'projects',
      payload,
      { matchColumn: 'id', matchValue: id }
    );

    if (error) {
      return errorResponse('Failed to update project', 500, error.message);
    }

    return successResponse(data, null, 200, 'Project fully updated');
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * PATCH /api/v1/projects/[id]
 * Partial project update (e.g. toggle is_featured, is_published, sort_order)
 */
export async function PATCH(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const { id } = await params;
    const body = await request.json();

    const patchPayload = buildProjectPayload(body, { isPatch: true });

    const { data, error } = await executeWithSchemaFallback(
      auth.supabase,
      'projects',
      patchPayload,
      { matchColumn: 'id', matchValue: id }
    );

    if (error) {
      return errorResponse('Failed to patch project', 500, error.message);
    }

    return successResponse(data, null, 200, 'Project patched successfully');
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * DELETE /api/v1/projects/[id]
 */
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const { id } = await params;

    const { data: existing } = await auth.supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    const { error } = await auth.supabase
      .from('projects')
      .delete()
      .eq('id', id);

    if (error) {
      return errorResponse('Failed to delete project', 500, error.message);
    }

    if (existing) {
      const inlinePaths = [
        ...extractInlineStoragePaths(existing.full_description),
        ...extractInlineStoragePaths(existing.full_content),
      ];
      await deletePortfolioAssets([existing.image_url, existing.cover_image_url, ...inlinePaths]);
    }

    return successResponse({ id }, null, 200, 'Project deleted successfully');
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}
