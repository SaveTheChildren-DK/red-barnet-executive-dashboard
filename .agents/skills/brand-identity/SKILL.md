---
name: brand-identity
description: Red Barnet brand identity (colors, Oswald/Lato fonts, logos, icons, charts). Read before creating or changing any UI, chart, or visual in this app.
---

# Red Barnet brand identity

Read `BRAND_GUIDELINES.md` at the repo root before any UI work. Key rules:

- Headlines: **Oswald** Medium (`font-heading`). All other text: **Lato** (`font-body`). Use SemiBold for navigation and table headers. Inter (`font-data`) is an optional exception for tables and dense data visuals only. Arial only as technical fallback.
- Red `#DA291C` (`rb-red`) must dominate; black, white, biscuit, dark grey support it.
- Charts use `chartPalette` from `packages/frontend/src/brand/tokens.ts` (red first, then the secondary colors including green, purple and pink).
- No large amounts of white text on red.
- Logos live in `packages/frontend/public/brand/logos/`; use the full logo only, never alter or split it, pick the variant by background.
- Use tokens from `packages/frontend/src/brand/brand.css` (`bg-rb-red`, `text-rb-black`, …) instead of hard-coded hex values.
- Do not link Google Fonts; fonts are bundled via `@fontsource`.
