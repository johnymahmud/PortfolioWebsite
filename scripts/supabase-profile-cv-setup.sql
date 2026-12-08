-- ==============================================================================
-- SUPABASE PROFILE, SETTINGS, AUTO-CV, CONTACT INBOX & DYNAMIC TAXONOMY SETUP
-- Run this script in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/uytqxpxbwzspxqffdgxv/sql
-- ==============================================================================

-- 1. Create public.site_profile (Single-row configuration for Portfolio & CV)
CREATE TABLE IF NOT EXISTS public.site_profile (
    id TEXT PRIMARY KEY DEFAULT 'default',
    brand_name TEXT NOT NULL DEFAULT 'Shah Mahmud',
    full_name TEXT NOT NULL DEFAULT 'Shah Mahmud',
    headline_role TEXT NOT NULL DEFAULT 'Fine Artist · Art Director · Creative Strategist',
    tagline TEXT DEFAULT 'Beyond creating visuals, I create meaning.',
    short_bio TEXT DEFAULT 'I believe every visual should communicate before it decorates. My work combines artistic sensitivity with strategic thinking, transforming ideas into meaningful visual experiences across fine arts, branding, advertising and digital communication.',
    objective TEXT DEFAULT 'Seeking creative leadership, art direction, and multidisciplinary visual design collaborations where artistic sensitivity meets strategic brand communication.',
    about_story TEXT DEFAULT '',
    email TEXT DEFAULT 'johnymahmud@gmail.com',
    phone TEXT DEFAULT '',
    location TEXT DEFAULT 'Bangladesh',
    website_url TEXT DEFAULT '',
    hero_eyebrow TEXT DEFAULT 'FINE ARTIST · ART DIRECTOR · CREATIVE STRATEGIST',
    hero_title_line1 TEXT DEFAULT 'Art begins',
    hero_title_line2 TEXT DEFAULT 'with freedom.',
    hero_title_accent TEXT DEFAULT 'Design gives it direction.',
    hero_description TEXT DEFAULT 'I create visual ideas rooted in art, culture, communication and creative strategy—across fine arts, advertising and emerging media.',
    hero_banner_url TEXT DEFAULT '/assets/images/johnymahmud.jpg',
    profile_photo_url TEXT DEFAULT '/assets/images/johnymahmud.jpg',
    custom_cv_pdf_url TEXT DEFAULT '',
    theme_preset TEXT NOT NULL DEFAULT 'editorial-dark',
    font_preset TEXT NOT NULL DEFAULT 'playfair-manrope',
    show_availability BOOLEAN NOT NULL DEFAULT false,
    availability_text TEXT DEFAULT 'Available for Art Direction & Commissions',
    design_tokens JSONB NOT NULL DEFAULT '{}'::jsonb,
    socials JSONB NOT NULL DEFAULT '{}'::jsonb,
    identity_highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
    experiences JSONB NOT NULL DEFAULT '[]'::jsonb,
    education JSONB NOT NULL DEFAULT '[]'::jsonb,
    skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    recognitions JSONB NOT NULL DEFAULT '[]'::jsonb,
    languages JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure new optional columns exist if site_profile was created earlier
ALTER TABLE public.site_profile
    ADD COLUMN IF NOT EXISTS show_availability BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS availability_text TEXT DEFAULT 'Available for Art Direction & Commissions',
    ADD COLUMN IF NOT EXISTS design_tokens JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Seed default profile row if not present
INSERT INTO public.site_profile (
    id,
    brand_name,
    full_name,
    headline_role,
    tagline,
    short_bio,
    objective,
    about_story,
    email,
    location,
    socials,
    identity_highlights,
    experiences,
    education,
    skills,
    recognitions,
    languages
)
VALUES (
    'default',
    'Shah Mahmud',
    'Shah Mahmud',
    'Fine Artist · Art Director · Creative Strategist',
    'Beyond creating visuals, I create meaning.',
    'I believe every visual should communicate before it decorates. My work combines artistic sensitivity with strategic thinking, transforming ideas into meaningful visual experiences across fine arts, branding, advertising and digital communication.',
    'Art Director, Visual Storyteller & Fine Artist dedicated to building timeless brand identities, cultural visual narratives, and high-impact advertising campaigns.',
    'Rooted in fine arts observation and refined through years of commercial advertising leadership, my practice bridges traditional artistic craft with modern brand strategy.',
    'johnymahmud@gmail.com',
    'Bangladesh',
    '{"behance":"https://www.behance.net/shahmahmud","linkedin":"https://linkedin.com","instagram":"https://instagram.com"}'::jsonb,
    '[
      {"label":"Profession","value":"Fine Artist"},
      {"label":"Role","value":"Art Director"},
      {"label":"Focus","value":"Creative Strategist"},
      {"label":"Experience","value":"8+ Years"},
      {"label":"Expertise","value":"Creative Leadership"},
      {"label":"Speciality","value":"Visual Communication"}
    ]'::jsonb,
    '[
      {"id":"exp-1","period":"Present","role":"Art Director & Creative Strategist","organization":"Independent & Agency Leadership","location":"Bangladesh","description":"Leading visual direction, creative thinking and meaningful brand experiences across ATL, BTL, and digital campaigns.","is_featured_home":true},
      {"id":"exp-2","period":"2020","role":"Senior Visual Creative","organization":"Creative Communications","location":"Bangladesh","description":"Developing integrated campaigns, visual systems and cross-platform creative communication.","is_featured_home":true},
      {"id":"exp-3","period":"2017","role":"Graphic Designer","organization":"Visual Design Studio","location":"Bangladesh","description":"Building a professional foundation in visual communication, branding and advertising design.","is_featured_home":true}
    ]'::jsonb,
    '[
      {"id":"edu-1","year":"Fine Arts & Visual Studies","degree":"Bachelor / Specialization in Fine Arts & Visual Communication","institution":"Academic Art & Design Training","details":"Focused on watercolor, drawing, composition, art history, and visual storytelling."}
    ]'::jsonb,
    '[
      {"id":"sk-1","category":"Art Direction & Strategy","items":["Creative Direction","Campaign Ideation","Brand Identity","Visual Storytelling","ATL / BTL / TTL"]},
      {"id":"sk-2","category":"Fine Arts & Craft","items":["Watercolor","Sketch & Drawing","Mixed Media","Editorial Illustration","Composition"]},
      {"id":"sk-3","category":"Design & Digital Tools","items":["Adobe Photoshop","Adobe Illustrator","Adobe InDesign","Figma","Generative AI Workflows"]}
    ]'::jsonb,
    '[
      {"id":"rec-1","type":"Awards","title":"Creative achievements and professional recognition.","issuer":"Advertising & Design","year":""},
      {"id":"rec-2","type":"Exhibitions","title":"Selected fine arts exhibitions and visual showcases.","issuer":"Fine Arts","year":""},
      {"id":"rec-3","type":"Publications","title":"Featured creative work, writing and published contributions.","issuer":"Press & Editorial","year":""},
      {"id":"rec-4","type":"Certifications","title":"Professional development, workshops and training.","issuer":"Creative Leadership","year":""}
    ]'::jsonb,
    '[
      {"name":"Bengali","proficiency":"Native / Bilingual"},
      {"name":"English","proficiency":"Professional Working Proficiency"}
    ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 2. Create public.contact_messages (Contact Form Inbox)
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
    ip_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status_created
ON public.contact_messages(status, created_at DESC);

-- 3. Create public.work_territories (Dynamic Creative Territory & Category Taxonomy)
CREATE TABLE IF NOT EXISTS public.work_territories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    kicker TEXT DEFAULT '',
    eyebrow TEXT DEFAULT '',
    description TEXT DEFAULT '',
    categories JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INT DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_work_territories_order
ON public.work_territories(sort_order ASC, created_at ASC);

-- Seed default 3 creative territories matching existing public routes & projects
INSERT INTO public.work_territories (name, slug, kicker, eyebrow, description, categories, sort_order, is_active)
VALUES
(
    'Fine Arts',
    'fine-arts',
    'Artistic Practice',
    'WATERCOLOR · SKETCH · DRAWING',
    'Selected personal works developed through observation, emotion, material exploration and visual interpretation.',
    '["Watercolor","Sketch","Drawing","Mixed Media"]'::jsonb,
    1,
    true
),
(
    'Professional Works',
    'professional-works',
    'Art Direction & Strategy',
    'ART DIRECTION · STRATEGY · COMMUNICATION',
    'Curated commercial work across campaigns, identity, advertising, experiences and digital communication.',
    '["Press Ad","Campaign","Logo","Event","Digital","ATL","BTL","TTL"]'::jsonb,
    2,
    true
),
(
    'Passion Works',
    'passion-works',
    'Personal Exploration',
    'PHOTOGRAPHY · PERFORMING ARTS · LITERATURE',
    'Creative activities beyond commissioned design—where photography, performance and literature become personal forms of expression.',
    '["Photography","Performing Arts","Literature","Experimental Art"]'::jsonb,
    3,
    true
)
ON CONFLICT (slug) DO NOTHING;

-- 4. Enable Strict RLS & Least-Privilege Grants
ALTER TABLE public.site_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_territories ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.site_profile FROM anon;
GRANT SELECT ON TABLE public.site_profile TO anon;
GRANT ALL ON TABLE public.site_profile TO authenticated, service_role;

REVOKE ALL ON TABLE public.contact_messages FROM anon;
GRANT INSERT ON TABLE public.contact_messages TO anon;
GRANT ALL ON TABLE public.contact_messages TO authenticated, service_role;

REVOKE ALL ON TABLE public.work_territories FROM anon;
GRANT SELECT ON TABLE public.work_territories TO anon;
GRANT ALL ON TABLE public.work_territories TO authenticated, service_role;

-- Drop any existing policies on new tables
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename IN ('site_profile', 'contact_messages', 'work_territories')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', pol.policyname, pol.schemaname, pol.tablename);
    END LOOP;
END $$;

-- Policies: site_profile
CREATE POLICY "Public can read site profile"
ON public.site_profile FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Admins can manage site profile"
ON public.site_profile FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Policies: contact_messages
CREATE POLICY "Public can submit unread contact messages"
ON public.contact_messages FOR INSERT
TO anon, authenticated
WITH CHECK (status = 'unread');

CREATE POLICY "Admins can manage contact messages"
ON public.contact_messages FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Policies: work_territories
CREATE POLICY "Public can read active territories"
ON public.work_territories FOR SELECT
TO anon, authenticated
USING (is_active = true);

CREATE POLICY "Admins can manage territories"
ON public.work_territories FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 5. Allow 'contact' notifications to be triggered by visitors
DROP POLICY IF EXISTS "System can insert engagement notifications" ON public.admin_notifications;
CREATE POLICY "System can insert engagement notifications"
ON public.admin_notifications FOR INSERT
TO anon, authenticated
WITH CHECK (type IN ('comment', 'reaction', 'share', 'contact'));
