# 🎨 Design System & Visual Tokens Specification

**Theme Architecture:** Zero-Hardcode Dynamic Theme & Single Variable Font System (CMS-Controlled)  
**Styles Directory:** `d:\Personal\PortfolioWebsite\styles`  

---

## 🎨 1. Semantic Color, Hover & Button Tokens (`styles/base.css`)

All public stylesheets consume semantic CSS variables injected via `styles/base.css` presets (`editorial-dark`, `warm-obsidian`, `gallery-light`) or overridden live from Admin Studio (`Theme & Typography` -> `site_profile.design_tokens`):

```css
:root {
  --bg: #0a0a0a;
  --surface: #111111;
  --surface-soft: #171717;
  --heading-color: #ffffff;
  --text: #f3f1eb;
  --body-color: #d4d4d8;
  --muted: #9a9994;
  --line: #2a2a2a;
  --accent: #ff3b30;

  /* Interactive Hover & Button Tokens */
  --hover-color: #ffffff;
  --hover-bg: rgba(255, 255, 255, 0.06);
  --button-bg: #f3f1eb;
  --button-text: #0a0a0a;
  --button-hover-bg: #ffffff;
  --button-hover-text: #0a0a0a;
}
```

> **Isolation Guarantees:** `SiteProfileContext.jsx` skips token injection on `/admin/*` so the Admin Studio remains in high-contrast dark mode regardless of public theme choice. `@media print` and `.cv-sheet` in `styles/profile-cv.css` preserve crisp white paper formatting for A4 PDF CV exports.

---

## 🔤 2. Single Variable Font System & Dynamic Scale Tokens

Variable Google Fonts (`Manrope`, `Plus Jakarta Sans`, `Inter`, `DM Sans`, plus optional `Playfair Display` / `Cormorant Garamond` serif pairs and `Noto Sans Bengali` / `Noto Serif Bengali`) are loaded in `app/layout.js`. Each theme defaults to one unified variable font (`--font-primary`, aliased to `--font-display`, `--font-body`, and `--font-mono`), achieving typographic hierarchy purely through CMS-adjustable weights and sizes:

| CSS Variable | Default | Purpose |
| :--- | :--- | :--- |
| **`--font-primary`** | `"Manrope", "Noto Sans Bengali", sans-serif` | Unified variable typeface (`manrope-unified`, `plus-jakarta-unified`, `inter-unified`, `dm-sans-unified`) |
| **`--heading-weight` / `--body-weight`** | `500` / `400` | Variable font weight contrast across headings & body copy |
| **`--heading-scale`** | `1` | Display heading scale multiplier (`0.8x–1.25x`) |
| **`--nav-font-size`** | `13.5px` | Top header & footer navigation links |
| **`--eyebrow-font-size`** | `13px` | Hero eyebrow & page subtitle labels |
| **`--section-label-size`** | `12px` | Numbered section kickers (`01 / 02 / 03`) |
| **`--meta-font-size`** | `12.5px` | Cards metadata, tags, dates & buttons |
| **`--body-font-size`** | `16px` | Base reading copy |

---

## 📁 3. CSS File Structure

- **`styles/base.css`:** Master variables, curated theme/font presets (`[data-theme]`, `[data-font]`), and reset rules.
- **`styles/layout.css`:** Site header, split-section grid, and global spacing rules.
- **`styles/components.css` & `styles/modules/*.css`:** Modular button, header, hero, identity, journey, contact, footer, gallery, and lightbox rules.
- **`styles/responsive.css`:** Mobile, tablet, and widescreen breakpoints.
- **`styles/homepage.css`:** Hero banner vignette (`color-mix` overlay) and homepage grid styling.
- **`styles/work.css` & `styles/modules/project-viewer.css`:** Work filter tabs, project cards, responsive Cloudinary media, and Behance-style vertical multi-image stack (`.viewer-gallery-stack`) in `ProjectViewerModal`.
- **`styles/journal-public.css`:** Art journal typography and reading modal.
- **`styles/engagement.css`:** Reactions, guest comments, and share toolbar styles.
- **`styles/profile-cv.css`:** Public `/about` dossier and print-ready `/cv` A4 layout.
- **`styles/admin/`:** Protected Admin Studio dark UI (`admin.css`, `modal.css`, `dashboard.css`, `journal.css`) including sticky 3-group sidebar, `+ Add New Project` quick-action, `All Works` clickable cards + `List ↔ Grid` view toggle + mini gallery thumbnail strips (`.dashboard-gallery-strip`), `.project-studio-*` Behance-style full-view two-column composer, and `.project-gallery-*` (`176×112` previews).
