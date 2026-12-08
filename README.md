# Shah Mahmud — Visual Artist & Art Director Portfolio CMS

A decoupled, multi-modular **Next.js 16 (App Router + Turbopack)** and **Supabase (PostgreSQL + Storage + Auth + Realtime)** portfolio and creative publishing platform designed for fine artists, art directors, and creative studios.

## Architecture & Key Features

- **Public Portfolio Frontend:** Distraction-free showcase across `/`, `/work`, `/work/[slug]`, `/about`, `/cv` (print-ready A4 PDF), `/atl`, `/fine-arts`, `/passion-works`, `/professional-works`, and `/journal`.
- **Protected Admin Studio (`/admin`):** Sticky 3-group sidebar (`All Works`, `＋ Add New Project`, `Journal`, `Territories & Categories`, `Comments Moderation`, `Engagement Analytics`, `Contact Inbox`, `Identity, Hero & Contact`, `Career, Education & CV`, `Theme & Typography`, `Account & Security`) backed by Supabase Auth (`is_admin`).
- **Behance-Style Full-View Project Studio:** Two-column full-screen composer (`Project Title`, `Short Overview`, `Cover Artwork`, and `RichTextEditor` multi-image case study canvas on the left; sticky Territory, Category, Metadata & Visibility inspector on the right; sticky top action bar).
- **Zero-Hardcode Design Token Engine:** Single variable font presets (`Manrope`, `Plus Jakarta Sans`, `Inter`, `DM Sans`, plus optional editorial serif pair) and live CMS-controlled font sizes, variable weights, heading/body/muted font colors, surfaces, borders, hover states, and button states stored in `site_profile.design_tokens`.
- **Standardized REST API (`/api/v1/...`):** Uniform JSON endpoints for Projects, Journals, Dynamic Territories, Profile/CV/Theme, Contact Inbox, Reactions, Comments (Honeypot + moderation), Shares, Analytics, and Realtime Notifications.

## Quick Start

```bash
npm install
cp .env.example .env.local   # Configure NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev                  # http://localhost:3000 (Public) & http://localhost:3000/admin (CMS Studio)
npm run build                # Verify production build
```

## Documentation & Memory Kit (`documentation/`)

- [`documentation/CURRENT_STATE.md`](./documentation/CURRENT_STATE.md) — Live routes, REST APIs, database tables, and phase status
- [`documentation/ARCHITECTURE_SYSTEM_DESIGN.md`](./documentation/ARCHITECTURE_SYSTEM_DESIGN.md) — 3-Tier system architecture and directory structure
- [`documentation/DATABASE_SCHEMA.md`](./documentation/DATABASE_SCHEMA.md) — PostgreSQL 10-table schemas, Storage buckets, and RLS policies
- [`documentation/DESIGN_SYSTEM.md`](./documentation/DESIGN_SYSTEM.md) — CSS variables, single variable font scale, and styling modules
- [`documentation/PROJECT_BLUEPRINT.md`](./documentation/PROJECT_BLUEPRINT.md) — Core modules, security model, and design guidelines
- [`documentation/ROADMAP_NEXT_STEPS.md`](./documentation/ROADMAP_NEXT_STEPS.md) — Completed milestones and upcoming phases
- [`documentation/AGENTS_WORKFLOW.md`](./documentation/AGENTS_WORKFLOW.md) — AI development & permission-first workflow protocol
