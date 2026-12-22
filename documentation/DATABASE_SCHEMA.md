# 🗄️ Database Schema & Storage Specification

**Database Engine:** Supabase PostgreSQL  
**Media & Storage Engines:** Cloudinary CDN (Primary Portfolio Images via signed `/api/v1/media/*`) + Supabase Storage Bucket (`portfolio-assets` for PDF CVs & legacy compatibility)  
**Project Reference URL:** `https://uytqxpxbwzspxqffdgxv.supabase.co`  

---

## 📊 1. Database Tables

### Table 1: `public.projects`
Stores all portfolio work items across Fine Arts, ATL/BTL, Commercial, and Passion categories.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, `gen_random_uuid()` | Unique project ID |
| `title` | `TEXT` | `NOT NULL` | Project Title |
| `work_type` | `TEXT` | `NOT NULL` | Territory (e.g. Fine Arts, Professional Works) |
| `category` | `TEXT` | `NOT NULL` | Specific Category (e.g. Campaign, Press Ad, Watercolor) |
| `slug` | `TEXT` | Optional / Unique | URL Slug |
| `year` / `project_year` | `TEXT` | Optional | Creation Year (e.g. 2026) |
| `client` / `client_name` | `TEXT` | Optional | Client or Organization Name |
| `image_url` / `cover_image_url` | `TEXT` | Optional | Cover / Main Image URL |
| `gallery_images` | `JSONB` / `TEXT[]` | Default: `'[]'` | Multi-image vertical gallery items `[{ url, caption, order }]` — normalized across legacy `TEXT[]` & `JSONB` via `normalizeGalleryImages()` (`scripts/supabase-projects-gallery.sql`) |
| `behance_url` | `TEXT` | Optional | External Behance Project Link |
| `video_url` | `TEXT` | Optional | External Video / Vimeo / YouTube Link |
| `description` / `short_description` | `TEXT` | Optional | Short Teaser / Summary |
| `full_content` / `full_description` | `TEXT` | Optional | Full HTML / Rich Text Details |
| `sort_order` | `INT` | Default: `1` | Manual Display Order |
| `is_featured` | `BOOLEAN` | Default: `true` | Show in Homepage Featured Section |
| `is_published` | `BOOLEAN` | Default: `true` | Publish Status Flag |
| `created_at` | `TIMESTAMPTZ`| Default: `NOW()` | Record Creation Timestamp |
| `updated_at` | `TIMESTAMPTZ`| Default: `NOW()` | Record Last Update Timestamp |

---

### Table 2: `public.journal_posts`
Stores art essays, folk art studies, and creative blog posts.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, `gen_random_uuid()` | Unique journal entry ID |
| `title` | `TEXT` | `NOT NULL` | Essay Title |
| `slug` | `TEXT` | `NOT NULL`, `UNIQUE` | URL Slug (e.g. `lokkhir-sora-folk-art`) |
| `category` | `TEXT` | `NOT NULL` | Essay Category (e.g. Art Journal, Opinion) |
| `status` | `TEXT` | Default: `'draft'` | Publication Status (`draft` / `published`) |
| `excerpt` | `TEXT` | Optional | Short Teaser Text |
| `content` | `TEXT` | Optional | Full HTML Rich Text Content |
| `cover_image` | `TEXT` | Optional | Cover Image URL |
| `is_featured` | `BOOLEAN` | Default: `false` | Featured Article Flag |
| `published_at` | `TIMESTAMPTZ`| Optional | Official Publication Date |
| `created_at` | `TIMESTAMPTZ`| Default: `NOW()` | Record Creation Timestamp |

---

### Table 3: `public.profiles`
Stores admin user permissions.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, FK to `auth.users` | User UUID |
| `display_name` | `TEXT` | Optional | User Full Name |
| `is_admin` | `BOOLEAN` | Default: `false` | Admin Privilege Flag |
| `created_at` | `TIMESTAMPTZ`| Default: `NOW()` | Creation Timestamp |

---

### Table 4: `public.reactions`
Stores anonymous, rate-limited visitor reactions/likes across projects and journals.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, `gen_random_uuid()` | Unique reaction ID |
| `target_type` | `TEXT` | `NOT NULL` (`project` / `journal`) | Target resource type |
| `target_id` | `UUID` | `NOT NULL` | Foreign ID of project or journal |
| `reaction_type` | `TEXT` | Default: `'heart'` | Reaction identifier (`heart`, `clap`) |
| `ip_hash` | `TEXT` | `NOT NULL` | SHA-256 salted hash of visitor IP for rate-limiting |
| `created_at` | `TIMESTAMPTZ`| Default: `NOW()` | Reaction timestamp |

---

### Table 5: `public.comments`
Stores guest/visitor comments with moderation workflow and anti-spam protection.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, `gen_random_uuid()` | Unique comment ID |
| `target_type` | `TEXT` | `NOT NULL` (`project` / `journal`) | Target resource type |
| `target_id` | `UUID` | `NOT NULL` | Foreign ID of project or journal |
| `author_name` | `TEXT` | `NOT NULL` | Display name of the commenter |
| `author_email` | `TEXT` | Optional | Email for avatar / moderation (never public) |
| `content` | `TEXT` | `NOT NULL` | Comment body text |
| `status` | `TEXT` | Default: `'pending'` | Moderation status (`pending`, `approved`, `rejected`) |
| `ip_hash` | `TEXT` | Optional | Visitor IP hash for spam filtering |
| `created_at` | `TIMESTAMPTZ`| Default: `NOW()` | Submission timestamp |
| `approved_at` | `TIMESTAMPTZ`| Optional | Moderation approval timestamp |

---

### Table 6: `public.share_logs`
Tracks analytics events whenever a visitor shares an artwork or journal article.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, `gen_random_uuid()` | Unique share log ID |
| `target_type` | `TEXT` | `NOT NULL` (`project` / `journal`) | Target resource type |
| `target_id` | `UUID` | `NOT NULL` | Foreign ID of project or journal |
| `platform` | `TEXT` | `NOT NULL` | Target channel (`whatsapp`, `linkedin`, `facebook`, `copy_link`) |
| `created_at` | `TIMESTAMPTZ`| Default: `NOW()` | Share timestamp |

---

### Table 7: `public.admin_notifications`
Central event hub for all live notifications delivered to the Admin CMS.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, `gen_random_uuid()` | Unique notification ID |
| `type` | `TEXT` | `NOT NULL` | Notification category (`comment`, `reaction`, `share`, `contact`) |
| `title` | `TEXT` | `NOT NULL` | Short title (e.g. "New Comment Pending") |
| `message` | `TEXT` | `NOT NULL` | Detail description of the action |
| `target_url` | `TEXT` | Optional | Quick link to moderate or view the item |
| `is_read` | `BOOLEAN` | Default: `false` | Read status flag |
| `created_at` | `TIMESTAMPTZ`| Default: `NOW()` | Notification generation timestamp |

---

### Table 8: `public.site_profile`
Single-row dynamic configuration table storing CMS identity, hero copy, career/CV data, theme/font presets, and JSONB design tokens (`scripts/supabase-profile-cv-setup.sql`).

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Primary Key, Default `'default'` | Singleton profile identifier |
| `brand_name`, `full_name` | `TEXT` | `NOT NULL` | Portfolio display name |
| `headline_role`, `tagline` | `TEXT` | Optional | Role subtitle & creative philosophy headline |
| `short_bio`, `objective`, `about_story` | `TEXT` | Optional | Bio & CV career narrative blocks |
| `email`, `phone`, `location`, `website_url` | `TEXT` | Optional | Contact & CV header metadata |
| `hero_eyebrow`, `hero_title_line1`, `hero_title_line2`, `hero_title_accent`, `hero_description` | `TEXT` | Optional | Dynamic homepage Hero copy |
| `hero_banner_url`, `profile_photo_url`, `custom_cv_pdf_url` | `TEXT` | Optional | Storage CDN URLs for hero photo, portrait, and PDF CV |
| `theme_preset`, `font_preset` | `TEXT` | `NOT NULL` | Active preset IDs (`editorial-dark`, `manrope-unified`, etc.) |
| `show_availability`, `availability_text` | `BOOLEAN`, `TEXT` | Default `false` | Optional Hero availability status pill |
| `design_tokens` | `JSONB` | Default `'{}'` | Live font sizes, variable weights, surface/border/hover & font-color tokens |
| `socials`, `identity_highlights`, `experiences`, `education`, `skills`, `recognitions`, `languages` | `JSONB` | Default `'{}'` / `'[]'` | Structured Identity, Career Timeline, Education, Skills, Awards & Languages |
| `updated_at` | `TIMESTAMPTZ` | Default `NOW()` | Last update timestamp |

---

### Table 9: `public.contact_messages`
Stores visitor inquiries submitted via the homepage contact form for review in the Admin Contact Inbox.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, `gen_random_uuid()` | Unique message ID |
| `name`, `email`, `subject`, `message` | `TEXT` | `NOT NULL` | Sender metadata & inquiry message |
| `status` | `TEXT` | Default `'unread'` (`unread`, `read`, `archived`) | Inbox triage state |
| `ip_hash` | `TEXT` | Optional | Salted HMAC-SHA-256 sender hash |
| `created_at` | `TIMESTAMPTZ` | Default `NOW()` | Submission timestamp |

---

### Table 10: `public.work_territories`
Stores dynamic Creative Territories (`Fine Arts`, `Professional Works`, `Passion Works`, and admin-created territories) along with their nested categories.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, `gen_random_uuid()` | Territory UUID |
| `name`, `slug` | `TEXT` | `NOT NULL`, `UNIQUE` | Territory title & dynamic `/work/[slug]` route slug |
| `kicker`, `eyebrow`, `description` | `TEXT` | Optional | Gallery header metadata |
| `categories` | `JSONB` | Default `'[]'` | Ordered list of category filters under this territory |
| `sort_order` | `INT` | Default `1` | Display ordering on `/work` |
| `is_active` | `BOOLEAN` | Default `true` | Controls public visibility |
| `created_at`, `updated_at` | `TIMESTAMPTZ` | Default `NOW()` | Lifecycle timestamps |

---

## 📦 2. Hybrid Media Storage & CDN Architecture

- **Primary Image CDN (`Cloudinary` via Signed `/api/v1/media/*`):** All new portfolio images (`portfolio/project-covers`, `portfolio/project-gallery`, `portfolio/project-inline`, `portfolio/journal-covers`, `portfolio/journal-inline`, `portfolio/profile`) upload via admin-verified SHA-1 signed requests (`lib/cloudinary.js`), delivered via `f_auto,q_auto` responsive presets (`lib/media-url.js`).
- **Document & Legacy Asset Bucket (`Supabase Storage: portfolio-assets`):** Stores custom CV PDFs (`cv/`), plus retains full backward-compatible reads and cleanup (`deletePortfolioAssets`) for pre-Cloudinary Supabase assets.
- **Allowed Operations:** 
  - `SELECT`: Public access allowed.
  - `INSERT / UPDATE / DELETE`: Restricted to authenticated admin sessions (`public.is_admin()` / `requireAdmin`).
- **Upload Constraints:** Max 12 MB raster/GIF image upload (client WebP optimization up to `2200px`), Max 10 MB PDF for `cv/`, and multi-provider orphan asset cleanup on record deletion.

---

## 🔒 3. Row Level Security (RLS) & Performance Indexes

### Indexes:
- `idx_journal_posts_slug` ON `journal_posts(slug)`
- `idx_journal_posts_status` ON `journal_posts(status)`
- `idx_reactions_target` ON `reactions(target_type, target_id)`
- `idx_reactions_ip_target` ON `reactions(target_type, target_id, ip_hash)`
- `idx_comments_target_status` ON `comments(target_type, target_id, status)`
- `idx_notifications_unread` ON `admin_notifications(is_read, created_at)`

### RLS Policies (`scripts/supabase-security-rls.sql` & `scripts/supabase-profile-cv-setup.sql`):
- **`profiles`:** Users can `SELECT` their own profile; `public.is_admin()` (`SECURITY DEFINER`) verifies `is_admin = true`.
- **`projects` & `journal_posts`:** Public `SELECT` for published items only. Authenticated Admin only for `INSERT`, `UPDATE`, `PATCH`, `DELETE`.
- **`reactions`:** Public `INSERT` (rate-limited via API) & `SELECT`; Admin `DELETE`.
- **`comments`:** Public `INSERT` (`status='pending'`, no `.select()` on anon insert); Public `SELECT` only where `status='approved'`; Admin full read & moderation rights.
- **`share_logs`:** Public `INSERT`; Admin only `SELECT`/`ALL`.
- **`admin_notifications`:** Public/System `INSERT` restricted to `type IN ('comment', 'reaction', 'share', 'contact')`; Authenticated Admin only `SELECT`, `UPDATE` (`is_read`), `DELETE`.
- **`site_profile`:** Public `SELECT`; Authenticated Admin only `ALL`.
- **`contact_messages`:** Public `INSERT` (`status='unread'`); Authenticated Admin only `ALL`.
- **`work_territories`:** Public `SELECT` where `is_active=true`; Authenticated Admin only `ALL`.

