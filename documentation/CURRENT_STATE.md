# 📍 Project Current State & Environment Status

**Project Name:** Shah Mahmud — Visual Artist & Art Director Portfolio  
**Active Working Path:** `d:\Personal\PortfolioWebsite` (Cross-PC Workspace)  
**Last Updated:** December 22, 2026  

---

## 🟢 Live Environment Status

- **Framework:** Next.js 16.2.12 (React 19.2.8) — Turbopack App Router
- **Architecture:** Unified 3-Tier Model (Public Frontend, REST API Engine with PATCH, Protected Admin Studio) — Single-User Beta Baseline with Decoupled SaaS-Ready Foundation
- **Active Git Branch:** `feat/cloudinary-media-cdn` (branched from `main` `613bb24`)
- **Dev Server:** Active on `http://localhost:3000` (Fast compilation, Turbopack verified)
- **Public Nav Cleanliness:** 100% Clean — `CMS Admin` link removed from all public visitor navigation headers.

---

## 🗺️ Verified Active Routes & REST API Endpoints

### 1. Presentation Layer (Public Pages & Admin)
| Route Path | Type | Purpose | Verified Status |
| :--- | :--- | :--- | :---: |
| `/` | Public Page | Main Home Page, Visual Identity & Creative Philosophy | ✅ 200 OK |
| `/work` | Public Page | Dynamic Creative Territories Hub | ✅ 200 OK |
| `/work/[slug]` | Public Page | Dynamic Territory Gallery for Admin-created Territories | ✅ 200 OK |
| `/about` | Public Page | Full Creative Dossier (Experience, Education, Skills, Awards) | ✅ 200 OK |
| `/cv` | Public Page | Automated 1–2 Page Print-Ready CV / PDF Export | ✅ 200 OK |
| `/atl` | Public Page | Above The Line / Commercial Campaigns | ✅ 200 OK |
| `/fine-arts` | Public Page | Fine Arts (Watercolors, Sketches, Mixed Media) | ✅ 200 OK |
| `/passion-works` | Public Page | Photography, Literature & Performing Arts | ✅ 200 OK |
| `/professional-works`| Public Page | Commercial Campaigns & Press Ads | ✅ 200 OK |
| `/journal` | Public Page | Art Essays, Folk Art Studies & Creative Blog | ✅ 200 OK |
| `/admin` | Admin Studio | Auth-protected Studio (Login, Magic Link, Password Update, CRUD, Moderation & Alerts) | ✅ 200 OK |

### 2. Backend REST API Layer (`/api/v1/...`)
| Endpoint | Supported Methods | Purpose | Verified Status |
| :--- | :--- | :--- | :---: |
| `/api/v1/projects` | `GET`, `POST` | Projects collection query & creation | ✅ 200 OK |
| `/api/v1/projects/[id]` | `GET`, `PUT`, `PATCH`, `DELETE` | Single project CRUD & partial updates | ✅ 200 OK |
| `/api/v1/journals` | `GET`, `POST` | Journal essays collection query & creation | ✅ 200 OK |
| `/api/v1/journals/[slug]`| `GET`, `PUT`, `PATCH`, `DELETE` | Single journal CRUD & partial updates | ✅ 200 OK |
| `/api/v1/reactions` | `GET`, `POST` | 1-click likes/reactions with IP rate-limiting | ✅ 200 OK |
| `/api/v1/comments` | `GET`, `POST`, `PATCH`, `DELETE` | Guest comments (Honeypot trap, moderation workflow) | ✅ 200 OK |
| `/api/v1/analytics/share`| `GET`, `POST` | Social share tracking (WhatsApp, LinkedIn, Facebook, Link) | ✅ 200 OK |
| `/api/v1/analytics/overview`| `GET` | Engagement Analytics Overview (Totals, Platform shares, per-item metrics) | ✅ 200 OK |
| `/api/v1/notifications`| `GET`, `PATCH`, `DELETE` | Admin live notification hub & mark-as-read | ✅ 200 OK |
| `/api/v1/profile` | `GET`, `PUT`, `PATCH` | Dynamic Site Identity, Hero, CV & Theme configuration | ✅ 200 OK |
| `/api/v1/contact` | `GET`, `POST`, `PATCH`, `DELETE` | Visitor contact inquiries & Admin Inbox management | ✅ 200 OK |
| `/api/v1/territories` | `GET`, `POST` | Dynamic Creative Territories & Categories listing/creation | ✅ 200 OK |
| `/api/v1/territories/[id]`| `PATCH`, `DELETE` | Update/delete territories & categories | ✅ 200 OK |
| `/api/v1/media/upload` | `POST` | Admin-only server-signed image upload to Cloudinary CDN (Max 12 MB) | ✅ 200 OK |
| `/api/v1/media/delete` | `POST`, `DELETE` | Admin-only Cloudinary asset cleanup (`destroy`) by URL or `public_id` | ✅ 200 OK |

---

## ☁️ Database & Services Status

- **Database Provider:** Supabase PostgreSQL (`https://uytqxpxbwzspxqffdgxv.supabase.co`)
- **Active Tables (10 Tables):**
  1. `public.projects` — Portfolio artworks & campaigns
  2. `public.journal_posts` — Essays & creative writing
  3. `public.profiles` — Admin privileges
  4. `public.reactions` — Anonymous, rate-limited visitor reactions
  5. `public.comments` — Guest comments with moderation (`pending`/`approved`/`rejected`)
  6. `public.share_logs` — Social share tracking
  7. `public.admin_notifications` — Realtime notification hub
  8. `public.site_profile` — Dynamic Identity, Hero, Career/CV, Theme & Font presets
  9. `public.contact_messages` — Visitor contact inquiries & Admin Inbox
  10. `public.work_territories` — Dynamic Creative Territories & Categories taxonomy
- **Storage & Media CDN:** Hybrid Architecture — **Cloudinary CDN** (`portfolio/*` via signed `/api/v1/media/*` + `f_auto,q_auto` responsive transforms) for images, plus **Supabase Storage** (`portfolio-assets/cv/` + legacy asset cleanup) for PDF CVs and backward-compatible files.
- **Security & Auth:** Supabase Auth (`johnymahmud@gmail.com` via `public.profiles.is_admin`) + Strict RLS (`scripts/supabase-security-rls.sql`) + Bearer JWT verification (`requireAdmin`) on admin APIs
- **Realtime Channel:** Supabase Realtime WebSocket enabled on `admin_notifications`
- **Environment Configuration:** Configured via `.env.local` with `.env.example` template tracked in Git.

---

## 🎯 Current Phase Summary

The project has achieved **Architecture v3 + Security & Media Hardening**:
1. **Public Site Isolation:** Casual visitors experience an international-grade, distraction-free artist portfolio with zero visible admin links.
2. **Auth & Strict RLS Protection:** `/admin` and all write/moderation/analytics API endpoints require verified Supabase Admin sessions (`profiles.is_admin = true`).
3. **Media Optimization & Fast Queries:** Eliminated Base64 bloat via browser WebP optimization, custom Quill Storage uploader (`journal-inline/`), orphan asset cleanup, and journal list column projection with pagination.
4. **Visitor Engagement Engine:** Integrated 1-click Hearts/Likes, Honeypot-protected Guest Comments, and Social Share toolbars into both `ProjectViewerModal` and `JournalReaderModal`.
5. **Admin Studio Upgrades:** Mounted `AdminNotificationBell` with live WebSocket unread badge counter, sticky 3-group Admin sidebar (`All Works` + quick-action `+ Add New Project`), URL `?tab=` persistence, Behance-style Two-Column Full-View Project Studio (`Esc` close + sticky Publish/Draft topbar), Portfolio Profile/CV Studio (`AccountSecuritySection` JSON Blueprint import/export), and dynamic Territories manager (`See My Work` preserved on public routes).
6. **Zero-Hardcode Single Variable Font & Dynamic Color/Hover Token Engine:** Unified public typography under CMS-controlled Single Variable Font presets (`manrope-unified`, `plus-jakarta-unified`, `inter-unified`, `dm-sans-unified`, plus optional serif pair), eliminated tiny hardcoded `10px/11px` & `DM Mono` rules, added explicit Font Color Scopes (`--heading-color`, `--text`, `--body-color`, `--muted` + `#ffffff` shortcut), and routed all surfaces, borders, hover states, and buttons through live `site_profile.design_tokens` CSS variables.
7. **Cloudinary Hybrid Media CDN Pipeline:** Decoupled image uploads (`uploadPortfolioImage` -> `/api/v1/media/upload` -> `res.cloudinary.com/portfolio/*`) and multi-provider orphan cleanup (`deletePortfolioAssets` -> Cloudinary + Supabase), paired with responsive `MEDIA_PRESETS` (`thumb` `w_320`, `card` `w_960`, `modal` `w_1800`, `hero` `w_1920` via `f_auto,q_auto`) while keeping PDF CVs safely in Supabase Storage.
8. **Behance Multi-Image Project Stack & Visual Dashboard UX:** Added `ProjectGalleryUploader` (`＋ Add Images (Multi-Select)`, drag-and-drop, captions, reorder, larger `176×112` editor previews) + multi-file inline `RichTextEditor` upload + `normalizeGalleryImages()` hybrid (`TEXT[]` + `JSONB`) parser + vertical full-width gallery stack in `ProjectViewerModal`. Upgraded Admin `All Works` cards with click-to-open Studio navigation, `Preview` modal (`ProjectViewerModal` inside Admin), mini gallery thumbnail strip + slide count pill badges, and a `List ↔ Grid` visual card view toggle.
