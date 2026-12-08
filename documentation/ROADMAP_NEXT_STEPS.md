# 🗺️ Project Roadmap & Next Steps

**Project:** Shah Mahmud Portfolio Website  
**Branch:** `feat/profile-settings-cv-studio`  

---

## ✅ Completed Milestones

- [x] **Milestone 0: Static to Next.js App Router Migration**
  - [x] Converted legacy HTML pages into Next.js App Router pages (`app/page.js`, `app/atl`, `app/fine-arts`, `app/journal`, `app/admin`).
  - [x] Modularized Supabase service layer (`lib/supabase/client.js`, `lib/supabase/projects.js`, `lib/supabase/journals.js`).
  - [x] Cleaned up root workspace clutter (`My portfolio`, `portfolio-admin-starter`).
  - [x] Permanently archived and removed legacy HTML static files.
  - [x] Created comprehensive `documentation/` suite.

---

## 🔮 Upcoming Feature Roadmap

### 📍 Phase 1: Dynamic Journal Detail Routes (`/journal/[slug]`)
- [ ] Create dynamic Next.js App route `app/journal/[slug]/page.js` to display full individual art essays with rich HTML typography.
- [ ] Add SEO Open Graph tags for social media sharing.

### 📍 Phase 2: Unified 3-Tier Architecture & Standard REST APIs (with PATCH)
- [x] **Tier A (Public Frontend):** Remove public `CMS Admin` link from global navigation header across all pages; convert into hidden/secret access.
- [x] **Tier B (Backend API Engine):** Implement modular Next.js Route Handlers (`app/api/v1/projects`, `app/api/v1/journals`, `reactions`, `comments`, `analytics`) with standardized `GET`, `POST`, `PUT`, `PATCH`, `DELETE` methods and uniform JSON responses.
- [x] **Tier C (Protected Admin Studio):** Implemented `/admin` Supabase Auth gate (Email/Password, Magic Link, Password Change, Logout), `requireAdmin` Bearer JWT verification on API routes, and Strict RLS (`scripts/supabase-security-rls.sql`).
- [x] **Media & Performance Hardening:** Eliminated Base64 image bloat with client-side WebP compression, 5 MB/MIME validation, custom Quill Supabase Storage uploader (`journal-inline/`), orphan Storage cleanup on delete, and journal list column projection with pagination.

### 📍 Phase 3: Interactive Engagement System (Like, Comment & Share)
- [x] **Smart Reactions (Likes):** Implement 1-click frictionless Heart/Clap counter with `localStorage` persistence and IP-hash rate limiting.
- [x] **Guest Comments Engine:** Guest submission form with Honeypot and Cloudflare Turnstile anti-spam protection; pending by default.
- [x] **Social Share Tracker:** Web Share API integration with copy link and event logging to `/api/v1/analytics/share`.

### 📍 Phase 4: Admin Live Notification Hub & Engagement Analytics
- [x] **Realtime Notification Bell:** Supabase Realtime WebSocket subscription for instant notification badges on new comments, likes, and shares.
- [x] **Comment Moderation Studio:** One-click Approve/Reject interface in `/admin` with instant live publishing.
- [x] **Visitor Engagement & Analytics Hub:** Top KPI stats cards, inline per-work metric pills (`❤️`, `💬`, `🔗`), and Content Performance leaderboard displaying most liked and shared projects and essays via `/api/v1/analytics/overview`.

### 📍 Phase 5: Dynamic Journal Detail Routes (`/journal/[slug]`)
- [ ] Create dynamic Next.js App route `app/journal/[slug]/page.js` to display full individual art essays with rich HTML typography.
- [ ] Add SEO Open Graph tags for social media sharing.

### 📍 Phase 6: Profile, Settings, Auto-CV & Dynamic Taxonomy Studio
- [x] Built **⚙️ Profile & Settings** studio (`Identity`, `Hero Banner`, `Career Timeline`, `Education`, `Skills`, `Recognitions`, `Languages`, `Theme & Font Presets`, and `Account & Security`).
- [x] Built public **`/about`** creative dossier and **`/cv`** print-ready A4 PDF generator (`@media print` + optional custom PDF upload).
- [x] Implemented **✉️ Contact Message Inbox** backed by Supabase `contact_messages` table & Realtime notifications.
- [x] Built **Dynamic Creative Territories & Categories** (`work_territories`, top-of-form inline `+ New`, Territory Manager modal, and dynamic `/work` + `/work/[slug]` routing).

### 📍 Phase 7: Production Deployment & Domain Setup
- [ ] Deploy Next.js repository to **Vercel** with automatic GitHub CD pipeline.
- [ ] Configure custom domain and SSL certificate.

