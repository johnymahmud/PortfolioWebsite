import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://uytqxpxbwzspxqffdgxv.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_mciDuuNRVSe-eZUkOe5AEA_VlmpDFeP';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Create a per-request Supabase client scoped to a user's Bearer JWT
 */
export function createSupabaseWithToken(accessToken) {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: accessToken
      ? { headers: { Authorization: `Bearer ${accessToken}` } }
      : {},
  });
}

/**
 * Retrieve Authorization header for authenticated admin API requests
 */
export async function getAdminAuthHeaders() {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
