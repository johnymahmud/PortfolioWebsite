# 🏗️ Architecture & System Design Blueprint

**Framework:** Next.js 16.2.12 (Turbopack App Router) + React 19.2.8  
**Architecture Model:** Unified 3-Tier Model (Frontend + REST API Engine + Protected Admin Studio)  
**Backend & Database:** Supabase Serverless BaaS (PostgreSQL + Storage + Realtime + Auth)  

---

## 📐 1. System Architecture Diagram

```mermaid
graph TD
    subgraph TierA [Tier A: Public Presentation Layer]
        PublicNav[SiteHeader & SiteFooter - Zero Admin Links]
        PublicPages["app/page.js, /work, /work/[slug], /about, /cv, /journal"]
        ProfileCtx[SiteProfileContext: Dynamic Theme, Font & Design Tokens]
        EngagementUI[components/engagement: ReactionButton, CommentSection, ShareToolbar]
        Modals[ProjectViewerModal, JournalReaderModal]
    end

    subgraph TierB [Tier B: REST API Layer - /api/v1]
        ProjectsAPI[app/api/v1/projects & /id: GET, POST, PUT, PATCH, DELETE]
        JournalsAPI[app/api/v1/journals & /slug: GET, POST, PUT, PATCH, DELETE]
        ProfileTaxAPI[app/api/v1/profile, /territories, /contact]
        MediaAPI[app/api/v1/media/upload & /delete: Signed Cloudinary Admin APIs]
        EngagementAPI[app/api/v1/reactions, /comments, /analytics/*]
        NotifAPI[app/api/v1/notifications: GET, PATCH, DELETE]
        ApiHelpers[lib/api-helpers.js: Response Formatter, requireAdmin & Salted IP Hasher]
    end

    subgraph TierC [Tier C: Creator CMS Studio & Future Multi-Plane SaaS]
        AdminApp[app/admin/page.js: Creator CMS Studio - Sticky Sidebar, All Works & Behance Studio]
        StudioPanels[ProfileSectionShell, TerritoryManagerPanel, ContactInboxPanel, Moderation]
        NotifBell[components/admin/AdminNotificationBell: Realtime WebSocket Alert]
        FutureSuperAdmin[Future Phase 7 Platform Control Panel: Registry, Audit Logs, Monitoring]
        FutureBilling[Future Phase 7 Pluggable Billing Adapter: Stripe, SSLCommerz, bKash, Paddle]
    end

    subgraph CloudBaaS [Cloud Infrastructure: Supabase + Cloudinary CDN]
        PostgreSQL[(PostgreSQL: 10 Tables with Strict RLS & Indexes)]
        StorageBucket[Supabase Storage: portfolio-assets PDF CV & Legacy Assets]
        CloudinaryCDN[Cloudinary CDN: Signed Images + f_auto,q_auto Responsive Delivery]
        RealtimeEngine[Supabase Realtime WebSocket Channel]
    end

    ProfileCtx --> PublicPages
    PublicPages --> Modals
    Modals --> EngagementUI
    EngagementUI -->|HTTP POST/GET| EngagementAPI
    PublicPages -->|HTTP GET| ProjectsAPI
    PublicPages -->|HTTP GET| JournalsAPI
    PublicPages -->|HTTP GET/POST| ProfileTaxAPI

    AdminApp --> ProjectsAPI
    AdminApp --> JournalsAPI
    AdminApp --> MediaAPI
    StudioPanels --> ProfileTaxAPI
    StudioPanels --> EngagementAPI
    NotifBell -->|Realtime WS| RealtimeEngine

    MediaAPI --> CloudinaryCDN
    TierB --> PostgreSQL
    TierB --> StorageBucket
```

---

## 📂 2. Directory Architecture & Layering

```
PortfolioWebsite/
 ├── app/                                 <-- App Router Presentation & API Layer
 │   ├── layout.js                        <-- Root Shell, Fonts, Global CSS
 │   ├── page.js                          <-- Dynamic Home Portfolio (/)
 │   ├── about/page.js                    <-- Full Creative Dossier (/about)
 │   ├── cv/page.js                       <-- Print-Ready Auto-CV (/cv)
 │   ├── work/page.js                     <-- Dynamic Work Territories Hub (/work)
 │   │   └── [slug]/page.js               <-- Dynamic Gallery for Any New Territory
 │   ├── atl/page.js                      <-- Public Commercial Portfolio (/atl)
 │   ├── fine-arts/page.js                <-- Public Fine Arts Gallery (/fine-arts)
 │   ├── passion-works/page.js            <-- Public Passion Projects (/passion-works)
 │   ├── professional-works/page.js       <-- Public Campaigns (/professional-works)
 │   ├── journal/page.js                  <-- Public Journal Essays (/journal)
 │   ├── admin/page.js                    <-- Auth-Protected Admin Studio (/admin)
 │   └── api/v1/                          <-- Standardized REST API Engine
 │       ├── projects/                    <-- Projects API (GET, POST)
 │       │   └── [id]/                    <-- Project Item API (GET, PUT, PATCH, DELETE)
 │       ├── journals/                    <-- Journals API (GET, POST)
 │       │   └── [slug]/                  <-- Journal Item API (GET, PUT, PATCH, DELETE)
 │       ├── territories/                 <-- Dynamic Territories & Categories API
 │       ├── profile/                     <-- Dynamic Identity, Career/CV & Theme API
 │       ├── contact/                     <-- Contact Form & Inbox API
 │       ├── media/                       <-- Signed Cloudinary Upload & Delete APIs
 │       │   ├── upload/route.js          <-- Admin-only SHA-1 signed upload
 │       │   └── delete/route.js          <-- Admin-only Cloudinary asset destroy
 │       ├── reactions/                   <-- Reactions API (GET, POST with Rate Limiting)
 │       ├── comments/                    <-- Comments API (GET, POST with Honeypot, PATCH, DELETE)
 │       ├── analytics/                   <-- Engagement Analytics Engine
 │       │   ├── share/                   <-- Share Tracking API (GET, POST)
 │       │   └── overview/                <-- Aggregated Overview & Ranking API (GET)
 │       └── notifications/               <-- Notifications API (GET, PATCH, DELETE)
 ├── components/                          <-- Modular UI Components
 │   ├── admin/                           <-- Admin WYSIWYG, ProjectGalleryUploader, Territories, Inbox & NotificationBell
 │   │   └── profile/                     <-- Modular Identity, Career/CV, Theme & Security Panels
 │   ├── context/                         <-- SiteProfileContext (Theme, Font & Profile Provider)
 │   ├── engagement/                      <-- ReactionButton, CommentSection, ShareToolbar
 │   ├── journal/                         <-- Journal Cards & JournalReaderModal
 │   ├── layout/                          <-- Shared SiteHeader, SiteFooter & Sidebar
 │   └── portfolio/                       <-- Territory Gallery, Filters, ProjectViewerModal
 ├── lib/                                 <-- Core Library & Pluggable Service Adapters
 │   ├── api-helpers.js                   <-- Uniform JSON Response, requireAdmin & IP Hasher
 │   ├── cloudinary.js                    <-- Server-only Cloudinary Config & SHA-1 Signing
 │   ├── media-url.js                     <-- Client/Server Responsive Transform Presets (MEDIA_PRESETS)
 │   └── supabase/                        <-- Client, Hybrid Storage Adapter, Unique Slug Resolver (schema-utils), Profile & Territories
 ├── styles/                              <-- Modular CSS System
 │   ├── base.css, layout.css             <-- Master CSS tokens, Single Variable Font presets, reset
 │   ├── modules/                         <-- header, hero, identity, journey, contact, footer, work-gallery, project-viewer (vertical stack)
 │   ├── profile-cv.css                   <-- About dossier & A4 print-ready CV styles
 │   ├── engagement.css                   <-- Reactions, comments, share buttons styling
 │   └── admin/                           <-- Admin sticky sidebar, KPI stats, All Works List/Grid cards, mini gallery strips & Behance studio styles
 ├── scripts/                             <-- Database SQL Migration Scripts
 │   ├── supabase-journal-setup.sql       <-- Projects & journals tables setup
 │   ├── supabase-engagement-setup.sql    <-- Reactions, comments, share_logs, notifications
 │   ├── supabase-security-rls.sql        <-- Strict RLS, profiles.is_admin & Storage policies
 │   ├── supabase-profile-cv-setup.sql    <-- site_profile, contact_messages & work_territories
 │   └── supabase-projects-gallery.sql    <-- Optional TEXT[] -> JSONB upgrade & GIN index for gallery_images
 └── documentation/                       <-- Memory Brain Kit Suite
```

---

## 🔒 3. Data Flow & Security Principles

1. **Uniform JSON Responses:** All REST APIs return standardized responses (`{ success, message, data, meta, error }`) with standard HTTP status codes (`200`, `201`, `400`, `404`, `429`, `500`).
2. **Visitor Privacy & Rate-Limiting:** IP addresses are never saved in raw text. They are salted and hashed via HMAC-SHA-256 (`getClientIpHash`) to enforce a maximum of 5 reactions per visitor per 24 hours without violating privacy laws (GDPR/CCPA compliant).
3. **Multi-Layer Anti-Bot Defense:**
   - Hidden Honeypot trap (`website`) silently catches and neutralizes automated bots.
   - Cloudflare Turnstile integration readiness.
   - Default `status = 'pending'` on all guest comments ensures zero malicious links or spam appear on the live website before admin approval.
4. **Real-time Push Notifications:** Admin receives live visual alerts with unread badge counters via Supabase Realtime WebSockets whenever a visitor comments, reacts, or shares an artwork.
5. **Engagement Analytics Aggregation:** High-performance aggregation endpoint (`/api/v1/analytics/overview`) computes live reaction totals, comment states, and multi-channel share distributions for top KPI dashboard cards and per-work performance leaderboards.
6. **Decoupled Client-Side Resilience & Schema Compatibility:** If any new table has not yet been migrated in Supabase, API handlers employ graceful schema fallbacks (`Could not find the table` catch). Additionally, `normalizeGalleryImages()` (`lib/media-url.js`) seamlessly parses both legacy `TEXT[]` and modern `JSONB` `gallery_images` values, while `executeWithUniqueSlug()` (`lib/supabase/schema-utils.js`) auto-resolves slug uniqueness collisions across projects and journals.

---

## 🧩 4. Multi-Modular Decoupled SaaS Basement (Five Isolated Domains)

To ensure new features, UI/UX redesigns, or payment methods can be added to any layer without breaking existing functionality, the platform separates responsibilities into **5 strictly decoupled domains**:

1. **Public Portfolio & Showcase Plane (`app/`, `components/portfolio/`, `components/journal/`, `styles/modules/`):** Renders creator portfolios, `/work/[slug]`, `/about`, `/cv`, `/journal`; zero dependency on Admin/Platform panels; scales to `/[username]` and Global Discover Feed in Phase 7.
2. **Creator CMS Dashboard Plane (`app/admin/`, `components/admin/*`):** Every registered creator receives the same isolated workspace (`All Works`, `＋ Add New Project`, Behance Studio, `Journal`, `Territories`, `Moderation`, `Analytics`, `Inbox`, `Profile/CV`, `Theme & Typography`), ready to scope by `owner_id`.
3. **Platform Super-Admin Control Panel (`/super-admin` — Phase 7):** Separate company governance plane (never mixed with Creator CMS): User Registry, Role/Ban Governance, Audit Logs, System Monitoring, Abuse Moderation, and Media Quota tracking.
4. **SaaS Subscription & Pluggable Payment Gateway Plane (`lib/billing/*`, `/api/v1/billing/*` — Phase 7):** Gateway-agnostic Payment Adapter supporting pluggable providers (**Stripe**, **SSLCommerz**, **bKash**, **Paddle**) via standardized webhooks and plan entitlement checks (`free`, `pro`, `studio`).
5. **Shared Infrastructure Adapters (`lib/`):** Pluggable Media Adapter (`storage.js` + `cloudinary.js` + `media-url.js`), Auth Guard (`requireAdmin` → future `requireTenantOwner` + `requirePlatformSuperAdmin`), and Uniform API Contract (`/api/v1/*`).
