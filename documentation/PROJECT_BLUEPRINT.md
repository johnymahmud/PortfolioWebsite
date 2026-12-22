# 🎯 Project Blueprint — Vision & Scope Specification

**Project Title:** Shah Mahmud Portfolio Website & Creative Platform  
**Owner:** Shah Mahmud (Multidisciplinary Visual Artist, Art Director & Creative Strategist)  
**Repository:** `PortfolioWebsite`  
**Current Active Branch:** `main` (Single-User Beta Baseline → Future Phase 7 Multi-Tenant SaaS)  

---

## 🎨 1. Vision & Objective

The primary objective of this project is to build an international-grade, visually stunning, multi-modular decoupled portfolio and CMS platform for **Shah Mahmud**. The site showcases a diverse body of creative work spanning Fine Arts, Commercial Campaigns, Above The Line (ATL) advertising, Photography, and Literature, paired with a dynamic Career/Auto-CV system, live CMS Theme & Typography controls, an interactive visitor engagement pipeline, and a Behance-style Admin Studio.

---

## 👥 2. Target Audience & Stakeholders

- **Art Collectors & Galleries:** Looking for fine arts, watercolors, sketches, and experimental art.
- **Advertising Agencies & Clients:** Seeking an experienced Art Director for ATL/BTL campaigns, brand identity, and commercial projects.
- **Readers & Art Enthusiasts:** Interested in reading art criticism, folk art essays, and creative journals.
- **Engaged Visitors & Peers:** Participating via constructive comments, appreciations (likes), social sharing, and direct contact inquiries.

---

## 🌟 3. Key Core Modules

1. **Dynamic Territory Portfolio Showcase (`/`, `/work`, `/work/[slug]`, `/atl`, `/fine-arts`, `/passion-works`, `/professional-works`):**
   - Dynamic territories and category filtering managed via `work_territories`.
   - High-resolution gallery cards with Behance-style full-screen case study viewer (`ProjectViewerModal`), video embeds, and external links.
   - Clean public navigation (`SiteHeader` / `SiteFooter`) with zero admin clutter.

2. **Dynamic Identity, Career Dossier & Auto-CV (`/about`, `/cv`):**
   - All Identity highlights, Hero copy, Availability badge, Career Timeline, Education, Skills, Recognitions, and Languages loaded dynamically from `site_profile`.
   - Print-ready 1–2 page A4 CV generator (`/cv`) with `@media print` styling and optional custom PDF upload.

3. **Art & Design Journal (`/journal`):**
   - Rich-text blogging engine reading from Supabase `journal_posts`.
   - Optimized typography for Bengali (`Noto Sans Bengali`, `Noto Serif Bengali`) and variable English families (`Manrope`, `Plus Jakarta Sans`, `Inter`, `DM Sans`).
   - Integrated full-screen article reader modal with scroll progress and sharing.

4. **Visitor Engagement & Contact Pipeline:**
   - **Reactions (Likes):** 1-click animated Heart counter with `localStorage` persistence and privacy-safe HMAC-SHA-256 IP/User-Agent rate-limiting.
   - **Guest Comments:** Frictionless guest submission backed by a 4-layer defense pipeline (Honeypot trap, IP hash rate-limiting, Turnstile readiness, pending moderation).
   - **Social Share Tracking & Contact Inbox:** Multi-channel sharing logged to `share_logs`, plus Honeypot-protected contact form routed to Admin Inbox (`contact_messages`).

5. **Standardized REST API Engine (`/api/v1/...`):**
   - Uniform JSON response structure across all endpoints (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) with `requireAdmin` Bearer JWT protection and graceful schema fallbacks.

6. **Admin Content Management & Behance-Style Studio (`/admin`):**
   - Sticky 3-group compact sidebar (`All Works`, `＋ Add New Project` quick-action, `Journal`, `Territories & Categories`, `Comments Moderation`, `Engagement Analytics`, `Contact Inbox`, `Identity, Hero & Contact`, `Career, Education & CV`, `Theme & Typography`, `Account & Security`).
   - **Behance-Style Full-View Project Studio:** Two-column full-screen workspace (`Project Title`, `Cover Artwork`, `RichTextEditor` multi-image case study canvas on the left; sticky Taxonomy, Metadata, Links & Visibility inspector on the right; sticky top action bar with Draft/Publish controls).
   - **Zero-Hardcode Theme & Typography Studio:** Single Variable Font presets, typography scale/weight controls, explicit Font Color Scopes (`--heading-color`, `--text`, `--body-color`, `--muted` with quick Crisp White `#ffffff` option), and full custom surface/border/hover/button color overrides.

---

## 💎 4. Aesthetic & Experience Guidelines

- **Theme Architecture:** Dynamic CMS-controlled themes (`editorial-dark`, `warm-obsidian`, `gallery-light`) plus live JSONB `design_tokens` customization across all public pages, while keeping `/admin` in dedicated high-contrast dark mode and `/cv` print paper crisp white.
- **Typography Architecture:** Single Variable Font per theme (`Manrope Unified` default) achieving clear editorial hierarchy purely via variable font weights and CMS-controlled font scales.
- **User Experience (UX):** Instant route transitions, sticky studio controls, URL-synced `?tab=` navigation, and responsive adaptation from mobile to widescreen monitors.
- **Security & Privacy:** Strict RLS (`public.is_admin()`), Bearer JWT enforcement, zero raw IPs stored, and WebP-optimized asset uploads.

---

## 🚀 5. Single-User Beta Strategy → Future Commercial Multi-Tenant SaaS Architecture

- **Current Phase (Single-User Beta & Personal Production):** Operated exclusively by one creator/admin (`public.profiles.is_admin`) with zero multi-tenant complexity overhead, while keeping all UI, themes, typography, territories, and CV data 100% decoupled via `site_profile` + `work_territories` + JSON Blueprint export/import.
- **Future Phase 7 (Behance-Style Multi-User Commercial SaaS):** Once Beta is battle-tested in production, the decoupled baseline evolves cleanly into a multi-creator platform by introducing `owner_id` / `tenant_id` columns & ownership RLS (`owner_id = auth.uid()`), dynamic creator handles (`/[username]`), a global **Discover / Explore Feed**, per-creator Cloudinary/Storage folders (`/{user_id}/...`), and subscription tier gating.
