import { supabase } from '@/lib/supabase/client';
import {
  successResponse,
  errorResponse,
  getClientIpHash,
  requireAdmin,
} from '@/lib/api-helpers';

export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/contact
 * Admin-only inbox listing
 */
export async function GET(request) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'all';
    const limit = Math.min(parseInt(searchParams.get('limit'), 10) || 100, 200);

    let query = auth.supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) {
      if (error.message && error.message.includes('Could not find the table')) {
        return successResponse([], { unreadCount: 0 });
      }
      return errorResponse('Failed to fetch contact messages', 500, error.message);
    }

    const unreadCount = (data || []).filter((m) => m.status === 'unread').length;
    return successResponse(data || [], { count: data?.length || 0, unreadCount });
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * POST /api/v1/contact
 * Public visitor contact form submission with honeypot anti-spam and admin notification
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      name = '',
      email = '',
      subject = '',
      message = '',
      honeypot_company = '',
    } = body;

    if (honeypot_company) {
      return successResponse({ submitted: true }, null, 201, 'Thank you! Your message has been received.');
    }

    if (name.trim().length < 2) {
      return errorResponse('Please enter your name.', 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return errorResponse('Please enter a valid email address.', 400);
    }
    if (subject.trim().length < 2) {
      return errorResponse('Please enter a subject.', 400);
    }
    if (message.trim().length < 5) {
      return errorResponse('Please enter your message.', 400);
    }

    const ipHash = getClientIpHash(request);

    // Insert without .select() to stay compatible with strict anon RLS
    const { error } = await supabase.from('contact_messages').insert([
      {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        status: 'unread',
        ip_hash: ipHash,
      },
    ]);

    if (error) {
      return errorResponse('Failed to save your message. Please try again later.', 500, error.message);
    }

    // Fire-and-forget admin bell notification
    supabase
      .from('admin_notifications')
      .insert([
        {
          type: 'contact',
          title: 'New Contact Inquiry',
          message: `${name.trim()} (${email.trim()}) sent: "${subject.trim().substring(0, 60)}"`,
          target_url: '/admin?tab=inbox',
          is_read: false,
        },
      ])
      .then(() => {})
      .catch(() => {});

    return successResponse(
      { submitted: true },
      null,
      201,
      'Thank you! Your message has been received.'
    );
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * PATCH /api/v1/contact
 * Admin-only status update (unread / read / archived)
 */
export async function PATCH(request) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const body = await request.json();
    const { id, status } = body;

    if (!id || !['unread', 'read', 'archived'].includes(status)) {
      return errorResponse('Valid message id and status are required', 400);
    }

    const { data, error } = await auth.supabase
      .from('contact_messages')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return errorResponse('Failed to update message status', 500, error.message);
    }

    return successResponse(data, null, 200, `Message marked as ${status}`);
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}

/**
 * DELETE /api/v1/contact?id=...
 */
export async function DELETE(request) {
  try {
    const auth = await requireAdmin(request);
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return errorResponse('Message id is required', 400);
    }

    const { error } = await auth.supabase
      .from('contact_messages')
      .delete()
      .eq('id', id);

    if (error) {
      return errorResponse('Failed to delete message', 500, error.message);
    }

    return successResponse({ id }, null, 200, 'Message deleted');
  } catch (err) {
    return errorResponse(err.message || 'Internal server error', 500);
  }
}
