import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createSupabaseWithToken } from '@/lib/supabase/client';

/**
 * Standardized Success Response
 */
export function successResponse(data, meta = null, status = 200, message = 'Success') {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      meta,
      error: null,
    },
    { status }
  );
}

/**
 * Standardized Error Response
 */
export function errorResponse(message, status = 400, details = null) {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
      meta: null,
      error: {
        status,
        message,
        details,
      },
    },
    { status }
  );
}

/**
 * Verify Bearer JWT and confirm admin privilege in public.profiles
 */
export async function requireAdmin(request) {
  const authHeader = request.headers.get('authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : '';

  if (!token) {
    return {
      error: errorResponse('Unauthorized: missing access token', 401),
      user: null,
      supabase: null,
    };
  }

  const scopedSupabase = createSupabaseWithToken(token);
  const { data: userData, error: userError } = await scopedSupabase.auth.getUser(token);

  if (userError || !userData?.user) {
    return {
      error: errorResponse('Unauthorized: invalid or expired session', 401),
      user: null,
      supabase: null,
    };
  }

  const { data: profile, error: profileError } = await scopedSupabase
    .from('profiles')
    .select('is_admin')
    .eq('id', userData.user.id)
    .single();

  if (profileError || !profile?.is_admin) {
    return {
      error: errorResponse('Forbidden: admin access required', 403),
      user: null,
      supabase: null,
    };
  }

  return {
    error: null,
    user: userData.user,
    supabase: scopedSupabase,
  };
}

/**
 * Create privacy-safe salted IP hash
 */
export function getClientIpHash(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const rawIp = forwarded ? forwarded.split(',')[0].trim() : realIp || '127.0.0.1';
  const salt = process.env.IP_HASH_SALT || 'shah-mahmud-portfolio-art-salt-2026';
  
  return crypto.createHmac('sha256', salt).update(rawIp).digest('hex').substring(0, 32);
}
