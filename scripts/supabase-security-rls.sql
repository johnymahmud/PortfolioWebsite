-- ==============================================================================
-- SUPABASE SECURITY HARDENING & STRICT RLS POLICIES (Phase 1)
-- Run this script in your Supabase SQL Editor AFTER creating/confirming
-- your admin user (johnymahmud@gmail.com) in Authentication -> Users.
-- ==============================================================================

-- 1. Ensure public.profiles table exists
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT,
    is_admin BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure johnymahmud@gmail.com is registered as admin in public.profiles
INSERT INTO public.profiles (id, display_name, is_admin)
SELECT id, 'Shah Mahmud', true
FROM auth.users
WHERE email = 'johnymahmud@gmail.com'
ON CONFLICT (id) DO UPDATE SET is_admin = true;

-- 2. Security-definer helper to verify admin privilege cleanly in RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND is_admin = true
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

-- 3. Enable RLS on all 7 public tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.share_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;

-- 4. Reset table-level privileges cleanly (least privilege for anon)
REVOKE ALL ON TABLE public.profiles FROM anon;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;

REVOKE ALL ON TABLE public.projects FROM anon;
GRANT SELECT ON TABLE public.projects TO anon;
GRANT ALL ON TABLE public.projects TO authenticated, service_role;

REVOKE ALL ON TABLE public.journal_posts FROM anon;
GRANT SELECT ON TABLE public.journal_posts TO anon;
GRANT ALL ON TABLE public.journal_posts TO authenticated, service_role;

REVOKE ALL ON TABLE public.reactions FROM anon;
GRANT SELECT, INSERT ON TABLE public.reactions TO anon;
GRANT ALL ON TABLE public.reactions TO authenticated, service_role;

REVOKE ALL ON TABLE public.comments FROM anon;
GRANT SELECT, INSERT ON TABLE public.comments TO anon;
GRANT ALL ON TABLE public.comments TO authenticated, service_role;

REVOKE ALL ON TABLE public.share_logs FROM anon;
GRANT INSERT ON TABLE public.share_logs TO anon;
GRANT ALL ON TABLE public.share_logs TO authenticated, service_role;

REVOKE ALL ON TABLE public.admin_notifications FROM anon;
GRANT INSERT ON TABLE public.admin_notifications TO anon;
GRANT ALL ON TABLE public.admin_notifications TO authenticated, service_role;

-- 5. Drop any legacy/permissive policies on the 7 public tables
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename IN (
              'profiles',
              'projects',
              'journal_posts',
              'reactions',
              'comments',
              'share_logs',
              'admin_notifications'
          )
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', pol.policyname, pol.schemaname, pol.tablename);
    END LOOP;
END $$;

-- 6. Strict RLS Policies: public.profiles
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- 7. Strict RLS Policies: public.projects
CREATE POLICY "Public can view published projects"
ON public.projects FOR SELECT
TO anon, authenticated
USING (is_published = true);

CREATE POLICY "Admins have full access to projects"
ON public.projects FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 8. Strict RLS Policies: public.journal_posts
CREATE POLICY "Public can view published journals"
ON public.journal_posts FOR SELECT
TO anon, authenticated
USING (status = 'published');

CREATE POLICY "Admins have full access to journal posts"
ON public.journal_posts FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 9. Strict RLS Policies: public.reactions
CREATE POLICY "Public can view reactions"
ON public.reactions FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Public can submit reactions"
ON public.reactions FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Admins can delete reactions"
ON public.reactions FOR DELETE
TO authenticated
USING (public.is_admin());

-- 10. Strict RLS Policies: public.comments
CREATE POLICY "Public can view approved comments"
ON public.comments FOR SELECT
TO anon, authenticated
USING (status = 'approved');

CREATE POLICY "Public can submit pending comments"
ON public.comments FOR INSERT
TO anon, authenticated
WITH CHECK (status = 'pending');

CREATE POLICY "Admins have full access to comments"
ON public.comments FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 11. Strict RLS Policies: public.share_logs
CREATE POLICY "Public can log shares"
ON public.share_logs FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Admins can manage share logs"
ON public.share_logs FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 12. Strict RLS Policies: public.admin_notifications
CREATE POLICY "System can insert engagement notifications"
ON public.admin_notifications FOR INSERT
TO anon, authenticated
WITH CHECK (type IN ('comment', 'reaction', 'share'));

CREATE POLICY "Admins can view and manage notifications"
ON public.admin_notifications FOR SELECT
TO authenticated
USING (public.is_admin());

CREATE POLICY "Admins can update notifications"
ON public.admin_notifications FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete notifications"
ON public.admin_notifications FOR DELETE
TO authenticated
USING (public.is_admin());

-- 13. Strict Storage Policies for bucket 'portfolio-assets'
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-assets', 'portfolio-assets', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public access to portfolio assets" ON storage.objects;
DROP POLICY IF EXISTS "Allow uploads to portfolio assets" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload portfolio assets" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update portfolio assets" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete portfolio assets" ON storage.objects;

CREATE POLICY "Public access to portfolio assets"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'portfolio-assets');

CREATE POLICY "Admins can upload portfolio assets"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'portfolio-assets' AND public.is_admin());

CREATE POLICY "Admins can update portfolio assets"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'portfolio-assets' AND public.is_admin())
WITH CHECK (bucket_id = 'portfolio-assets' AND public.is_admin());

CREATE POLICY "Admins can delete portfolio assets"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'portfolio-assets' AND public.is_admin());
