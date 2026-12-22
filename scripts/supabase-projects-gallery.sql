-- ==============================================================================
-- OPTIONAL: CONVERT OR ADD gallery_images AS JSONB ON public.projects
-- Note: The Next.js app supports BOTH legacy TEXT[] and JSONB transparently.
-- Run this only if you want PostgreSQL to store pure JSONB going forward:
-- https://supabase.com/dashboard/project/uytqxpxbwzspxqffdgxv/sql
-- ==============================================================================

ALTER TABLE public.projects
    ADD COLUMN IF NOT EXISTS gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'projects'
          AND column_name = 'gallery_images'
          AND data_type = 'ARRAY'
    ) THEN
        ALTER TABLE public.projects
            ALTER COLUMN gallery_images DROP DEFAULT,
            ALTER COLUMN gallery_images TYPE JSONB
                USING COALESCE(to_jsonb(gallery_images), '[]'::jsonb),
            ALTER COLUMN gallery_images SET DEFAULT '[]'::jsonb;
    END IF;
END $$;
