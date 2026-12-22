import { successResponse, errorResponse, requireAdmin } from '@/lib/api-helpers';
import { updateTerritory, deleteTerritory } from '@/lib/supabase/territories';

/**
 * PATCH /api/v1/territories/[id]
 */
export async function PATCH(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const { id } = await params;
    const body = await request.json();
    const updated = await updateTerritory(id, body, auth.supabase);
    return successResponse(updated, null, 200, 'Territory updated');
  } catch (err) {
    return errorResponse(err.message || 'Failed to update territory', 500);
  }
}

/**
 * DELETE /api/v1/territories/[id]
 */
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const { id } = await params;
    await deleteTerritory(id, auth.supabase);
    return successResponse({ id }, null, 200, 'Territory deleted');
  } catch (err) {
    return errorResponse(err.message || 'Failed to delete territory', 500);
  }
}
