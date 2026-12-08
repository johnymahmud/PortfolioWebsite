import { supabase } from '@/lib/supabase/client';
import { successResponse, errorResponse, requireAdmin } from '@/lib/api-helpers';
import { fetchSiteProfile, saveSiteProfile } from '@/lib/supabase/profile';

export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/profile
 * Publicly returns site identity, hero, CV profile, and theme settings (with fallback)
 */
export async function GET() {
  try {
    const profile = await fetchSiteProfile(supabase);
    return successResponse(profile);
  } catch (err) {
    return errorResponse(err.message || 'Failed to load profile', 500);
  }
}

/**
 * PUT /api/v1/profile
 * Admin-protected update of full site profile & CV data
 */
export async function PUT(request) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const body = await request.json();
    const updated = await saveSiteProfile(body, auth.supabase);
    return successResponse(updated, null, 200, 'Profile & settings saved successfully');
  } catch (err) {
    return errorResponse(err.message || 'Failed to save profile', 500);
  }
}

export async function PATCH(request) {
  return PUT(request);
}
