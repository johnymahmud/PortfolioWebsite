import { supabase } from '@/lib/supabase/client';
import { successResponse, errorResponse, requireAdmin } from '@/lib/api-helpers';
import { fetchTerritories, createTerritory } from '@/lib/supabase/territories';

export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/territories
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get('includeInactive') === 'true';

    let db = supabase;
    if (includeInactive) {
      const auth = await requireAdmin(request);
      if (auth.error) return auth.error;
      db = auth.supabase;
    }

    const list = await fetchTerritories({ activeOnly: !includeInactive }, db);
    return successResponse(list, { count: list.length });
  } catch (err) {
    return errorResponse(err.message || 'Failed to fetch territories', 500);
  }
}

/**
 * POST /api/v1/territories
 */
export async function POST(request) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const body = await request.json();
    const created = await createTerritory(body, auth.supabase);
    return successResponse(created, null, 201, 'Territory created');
  } catch (err) {
    return errorResponse(err.message || 'Failed to create territory', 500);
  }
}
