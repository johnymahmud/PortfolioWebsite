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
        EngagementAPI[app/api/v1/reactions, /comments, /analytics/*]
        NotifAPI[app/api/v1/notifications: GET, PATCH, DELETE]
        ApiHelpers[lib/api-helpers.js: Response Formatter, requireAdmin & Salted IP Hasher]
    end

    subgraph TierC [Tier C: Protected Admin Studio]
        AdminApp[app/admin/page.js: Sticky 3-Group Sidebar, All Works & Full-View Behance Studio]
        StudioPanels[ProfileSectionShell, TerritoryManagerPanel, ContactInboxPanel, Moderation]
        NotifBell[components/admin/AdminNotificationBell: Realtime WebSocket Alert]
    end

    subgraph CloudBaaS [Cloud BaaS: Supabase PostgreSQL & Storage]
        PostgreSQL[(PostgreSQL: 10 Tables with Strict RLS & Indexes)]
        StorageBucket[Supabase Storage: portfolio-assets]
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
    StudioPanels --> ProfileTaxAPI
    StudioPanels --> EngagementAPI
    NotifBell -->|Realtime WS| RealtimeEngine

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
 │       ├── reactions/                   <-- Reactions API (GET, POST with Rate Limiting)
 │       ├── comments/                    <-- Comments API (GET, POST with Honeypot, PATCH, DELETE)
 │       ├── analytics/                   <-- Engagement Analytics Engine
 │       │   ├── share/                   <-- Share Tracking API (GET, POST)
 │       │   └── overview/                <-- Aggregated Overview & Ranking API (GET)
 │       └── notifications/               <-- Notifications API (GET, PATCH, DELETE)
 ├── components/                          <-- Modular UI Components
 │   ├── admin/                           <-- Admin WYSIWYG, Territories, Inbox & NotificationBell
 │   │   └── profile/                     <-- Modular Identity, Career/CV, Theme & Security Panels
 │   ├── context/                         <-- SiteProfileContext (Theme, Font & Profile Provider)
 │   ├── engagement/                      <-- ReactionButton, CommentSection, ShareToolbar
 │   ├── journal/                         <-- Journal Cards & JournalReaderModal
 │   ├── layout/                          <-- Shared SiteHeader, SiteFooter & Sidebar
 │   └── portfolio/                       <-- Territory Gallery, Filters, ProjectViewerModal
 ├── lib/                                 <-- Core Library & Services
 │   ├── api-helpers.js                   <-- Uniform JSON Response, requireAdmin & IP Hasher
 │   └── supabase/                        <-- Client, Storage Optimizer, Profile, Territories & Schema Utils
 ├── styles/                              <-- Modular CSS System
 │   ├── base.css, layout.css             <-- Master CSS tokens, Single Variable Font presets, reset
 │   ├── modules/                         <-- buttons, header, hero, identity, journey, contact, footer, work-gallery, project-viewer
 │   ├── profile-cv.css                   <-- About dossier & A4 print-ready CV styles
 │   ├── engagement.css                   <-- Reactions, comments, share buttons styling
 │   └── admin/                           <-- Admin studio, sticky sidebar, KPI stats & Behance full-view studio styles
 ├── scripts/                             <-- Database SQL Migration Scripts
 │   ├── supabase-journal-setup.sql       <-- Projects & journals tables setup
 │   ├── supabase-engagement-setup.sql    <-- Reactions, comments, share_logs, notifications
 │   ├── supabase-security-rls.sql        <-- Strict RLS, profiles.is_admin & Storage policies
 │   └── supabase-profile-cv-setup.sql    <-- site_profile, contact_messages & work_territories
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
6. **Decoupled Client-Side Resilience:** If any new table has not yet been migrated in Supabase, the API handlers employ graceful schema fallbacks (`Could not find the table` catch) so the public portfolio continues functioning with 100% uptime.
