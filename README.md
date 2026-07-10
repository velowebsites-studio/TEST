# SH Contracting website

Static multi-page marketing site for SH Contracting (forestry & civil groundworks, Sizewell, Suffolk).

## Structure

- `src/partials/` — shared `head.html`, `header.html`, `footer.html` templates (use `{{BASE}}`, `{{TITLE}}`, etc. tokens)
- `src/pages/` — per-page body content, assembled by the build script
- `src/input.css` — Tailwind source, compiled to `assets/css/main.css`
- `build.js` — assembles partials + page content into the final static HTML files at the repo root, and generates `sitemap.xml`
- `assets/` — compiled CSS, self-hosted fonts, icons, vendor CSS (FontAwesome), and real project photos

The built output (`index.html`, `services/*.html`, `areas/*.html`, etc.) is committed directly, since this site is served as-is by GitHub Pages with no build step at deploy time.

## Editing content

Edit the relevant file under `src/pages/`, or the shared partials under `src/partials/` for anything that appears on every page (nav, footer). Then rebuild:

```bash
npm install
npm run build   # rebuilds assets/css/main.css and all page HTML
```

## Known follow-ups

- The lead form (`assets/js/site.js`, `LEAD_DELIVERY_EMAIL`) currently points at a placeholder address — swap it for the real business inbox.
- Reviews are stored in the visitor's own browser (`localStorage`) only; a shared review feed needs a real backend.
- No custom domain configured yet — currently served from the default GitHub Pages URL.
