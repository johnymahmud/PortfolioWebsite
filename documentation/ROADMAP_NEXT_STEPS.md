# 🗺️ Project Roadmap & Next Steps

**Project:** Shah Mahmud Portfolio Website  
**Branch:** `main`  

---

## ✅ Completed Milestones

- [x] **Milestone 0: Static to Next.js App Router Migration**
  - [x] Converted legacy HTML pages into Next.js App Router pages (`app/page.js`, `app/atl`, `app/fine-arts`, `app/journal`, `app/admin`).
  - [x] Modularized Supabase service layer (`lib/supabase/client.js`, `lib/supabase/projects.js`, `lib/supabase/journals.js`).
  - [x] Cleaned up root workspace clutter (`My portfolio`, `portfolio-admin-starter`).
  - [x] Permanently archived and removed legacy HTML static files.
  - [x] Created comprehensive `documentation/` suite.

---

## 🔮 Implemented Milestones & Upcoming Roadmap

### 📍 Phase 1 & 2: Unified 3-Tier Architecture, Auth & Media Hardening
- [x] **Tier A (Public Frontend):** Clean visitor navigation (`SiteHeader` / `SiteFooter`, zero public admin links).
- [x] **Tier B (Backend API Engine):** Modular Next.js Route Handlers (`/api/v1/projects`, `/journals`, `/reactions`, `/comments`, `/analytics/*`, `/notifications`, `/profile`, `/contact`, `/territories`) with standardized `GET`, `POST`, `PUT`, `PATCH`, `DELETE` and schema fallbacks.
- [x] **Tier C (Protected Admin Studio):** `/admin` Supabase Auth gate (Email/Password, Magic Link, Password Change, Logout), `requireAdmin` Bearer JWT verification, and Strict RLS (`scripts/supabase-security-rls.sql`).
- [x] **Media & Performance Hardening:** Browser WebP compression (max 5 MB), custom Quill Supabase Storage uploader (`journal-inline/`, `project-inline/`), orphan Storage cleanup on delete, and PDF upload support.

### 📍 Phase 3 & 4: Interactive Engagement, Live Notification Hub & Analytics
- [x] **Smart Reactions, Guest Comments & Share Tracking:** 1-click Heart reactions with `localStorage` & HMAC-SHA-256 IP-hash rate limiting, Honeypot-protected Guest Comments (pending moderation by default), and Share Analytics (`/api/v1/analytics/overview`).
- [x] **Realtime Notification Bell & Comment Moderation:** Live Supabase Realtime WebSocket badge alerts + 1-click Approve/Reject/Delete moderation studio.

### 📍 Phase 5: Profile, Auto-CV, Dynamic Taxonomy, Behance Studio & Zero-Hardcode Design System
- [x] **Profile, Career & Auto-CV Studio:** Full CMS configuration (`Identity`, `Hero Banner`, `Availability Pill`, `Career Timeline`, `Education`, `Skills`, `Recognitions`, `Languages`, `Account & Security` JSON Blueprint import/export) + public `/about` & print-ready A4 `/cv` PDF pages.
- [x] **Dynamic Creative Territories & Categories:** `work_territories` management (`TerritoryManagerPanel`), inline `+ New` quick-add inside Project Studio, and dynamic `/work` + `/work/[slug]` routes.
- [x] **Contact Inbox:** Homepage form stored in `contact_messages` with live Realtime notifications & Admin Inbox triage.
- [x] **Admin Studio UX & Behance-Style Project Composer:** Sticky 3-group compact sidebar (`All Works` + quick-action `＋ Add New Project`), URL `?tab=` sync, scoped KPIs, and two-column full-view Behance project canvas (`Esc` close + sticky Publish/Draft topbar).
- [x] **Zero-Hardcode Single Variable Font & Design Token Engine:** Unified Single Variable Font presets (`Manrope Unified`, `Plus Jakarta Sans`, `Inter`, `DM Sans`, plus optional serif pair), CMS weight/size sliders, explicit Font Color Scopes (`--heading-color`, `--text`, `--body-color`, `--muted` + Crisp White shortcut), and full surface/border/hover/button token overrides (`site_profile.design_tokens`).

### 📍 Phase 6 (Active / Upcoming): Media CDN, Showcase, Essay Routes & Production Launch
- [ ] **Cloudinary Image Storage & CDN Integration (Next Active Step):** Server-signed Cloudinary uploads for portfolio artworks, project inline case studies, journals, and profile images with automatic responsive CDN transforms + clean backward compatibility for existing Supabase assets.
- [ ] **Homepage Featured Works & Journals Showcase (Deferred):** Curated featured project cards & latest essays preview on `/` (with CMS toggles).
- [ ] **Dynamic Journal Detail Routes (`/journal/[slug]`):** Individual SEO-friendly essay route with Open Graph tags.
- [ ] **Cloudflare Turnstile Production Keys:** Configure live `NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY` for public comment/contact forms.
- [ ] **Production Hosting (Vercel + Custom Domain):** Deploy `main` to Vercel with production environment variables and DNS SSL.

### 📍 Phase 7 (Future Expansion): Commercial Multi-Tenant Behance-Like SaaS Platform
- [ ] **Single-User Beta Sign-Off:** Complete personal portfolio Beta testing on live production before opening public creator registration.
- [ ] **Multi-Tenant Database & RLS Evolution:** Add `owner_id` / `tenant_id` and creator `username` across `site_profile`, `projects`, `journal_posts`, `work_territories`, `contact_messages`, and `admin_notifications` (`auth.uid() = owner_id` policies).
- [ ] **Creator Handles & Discover Feed:** Public `/[username]` (or subdomain) portfolio routing, onboarding studio, template cloning from JSON blueprints, and global Behance-style Discover feed.
- [ ] **Storage Quotas & Subscription Billing:** User-scoped media paths, CDN bandwidth/storage tiers, and SaaS billing integration.

