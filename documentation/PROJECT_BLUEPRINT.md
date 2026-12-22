# 🎯 Project Blueprint — Vision & Scope Specification

**Project Title:** Shah Mahmud Portfolio Website & Creative Platform  
**Owner:** Shah Mahmud (Multidisciplinary Visual Artist, Art Director & Creative Strategist)  
**Repository:** `PortfolioWebsite`  
**Current Phase & Strategy:** `feat/cloudinary-media-cdn` → Merge to `main` after UI/UX & Refactoring Polish → Single-User Beta on Vercel → Future Phase 7 Two-Plane Commercial SaaS  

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
   - **All Works Visual Hub:** Clickable project cards opening Project Studio directly, live in-Admin **`Preview`** modal (`ProjectViewerModal`), mini gallery thumbnail strips (`54×38px` up to 5 slides + slide count badge), and instant **`List ↔ Grid`** Behance card view toggle.
   - **Behance-Style Full-View Project Studio:** Two-column full-screen workspace (`Project Title`, `Cover Artwork`, `ProjectGalleryUploader` multi-image slide stack with `176×112` previews, drag-and-drop & captions, and `RichTextEditor` multi-image case study canvas on the left; sticky Territory, Category, Metadata, Links & Visibility inspector on the right; sticky top action bar with Draft/Publish controls).
   - **Hybrid Cloudinary + Supabase Media Pipeline:** Signed CDN image delivery (`f_auto,q_auto`, Max 12 MB) paired with Supabase Storage for PDF CVs (`cv/`) and legacy backward compatibility.
   - **Zero-Hardcode Theme & Typography Studio:** Single Variable Font presets, typography scale/weight controls, explicit Font Color Scopes (`--heading-color`, `--text`, `--body-color`, `--muted` with quick Crisp White `#ffffff` option), and full custom surface/border/hover/button color overrides.

---

## 💎 4. Aesthetic & Experience Guidelines

- **Theme Architecture:** Dynamic CMS-controlled themes (`editorial-dark`, `warm-obsidian`, `gallery-light`) plus live JSONB `design_tokens` customization across all public pages, while keeping `/admin` in dedicated high-contrast dark mode and `/cv` print paper crisp white.
- **Typography Architecture:** Single Variable Font per theme (`Manrope Unified` default) achieving clear editorial hierarchy purely via variable font weights and CMS-controlled font scales.
- **User Experience (UX):** Instant route transitions, sticky studio controls, URL-synced `?tab=` navigation, and responsive adaptation from mobile to widescreen monitors.
- **Security & Privacy:** Strict RLS (`public.is_admin()`), Bearer JWT enforcement, zero raw IPs stored, and WebP-optimized asset uploads.

---

## 🚀 5. Business Model & Expansion Strategy: Single-User Beta → Two-Plane Commercial SaaS

- **Pre-Launch Quality Gate (Current Focus before Vercel Deploy):** Before deploying to Vercel for live Beta testing, complete planned fixing, refactoring, UI/UX polishing, Featured Showcase, and `/journal/[slug]` SEO routes locally.
- **Stage 1 — Single-User Beta & Personal Production (Portfolio-First Validation):** Operated exclusively by one creator/admin (`public.profiles.is_admin`) in real production on Vercel to validate speed, Cloudinary CDN workflow, Behance gallery UX, and CMS stability before inviting public users.
- **Modular 5-Plane Isolation Guarantee:** Public Showcase (`/`), Creator CMS Dashboard (`/admin`), Platform Control Panel (`/super-admin`), Billing & Payment Gateways (`/api/v1/billing/*`), and Infrastructure Adapters (`lib/*`) remain strictly separated so modifying any module or UI/UX never breaks another plane.
- **Stage 2 — Commercial Multi-Tenant SaaS & Template Ecosystem (Phase 7):**
  1. **Creator CMS Dashboard (For Every Registered User):** Every subscriber/registered creator receives this exact CMS Studio scoped strictly to their `owner_id` (`/[username]` or custom domain + Global Behance-style Discover Feed + isolated `/{user_id}/` Cloudinary/Storage folders).
  2. **Company / Platform Super-Admin Control Panel (`/super-admin`):** Completely separate platform owner master dashboard featuring **User Registry**, **Audit Logs**, **System Activity Monitoring**, **Abuse/Content Moderation**, and **Media/Bandwidth Quota Control**.
  3. **Commercial Monetization (Templates + Subscriptions via `lib/billing/*`):** Dual revenue model — selling turnkey customizable portfolio template blueprints (via JSON Blueprint + Theme/Token engine) AND recurring SaaS creator tiers (`Free`, `Pro`, `Studio`) powered by pluggable payment gateways (**Stripe**, **SSLCommerz**, **bKash**, **Paddle**).
