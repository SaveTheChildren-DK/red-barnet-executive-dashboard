---
name: brand-identity
description: Red Barnet brand identity (colors, Oswald/Lato fonts, logos, icons, charts). Read before creating or changing any UI, chart, or visual in this app.
---

# Red Barnet brand identity

Read `BRAND_GUIDELINES.md` at the repo root before any UI work. Key rules:

- Headlines: **Oswald** Medium (`font-heading`). All other text: **Lato** (`font-body`). Use SemiBold for navigation and table headers. Inter (`font-data`) is the default for data labels in data visualisations (values, axis labels, legends) and for tables and dense numeric visuals; never for headlines, navigation or body text. Arial only as technical fallback.
- Red `#DA291C` (`rb-red`) must dominate; black, white, biscuit, dark grey support it.
- Charts use `chartPalette` from `packages/frontend/src/brand/tokens.ts` (red first, then the secondary colors including green, purple and pink).
- Secondary colors may use their accent tones: Lighter 80 %, Lighter 60 %, Lighter 40 %, Darker 25 % and Darker 50 % (`accentTints` in `tokens.ts`).
- No large amounts of white text on red.
- Logos live in `packages/frontend/public/brand/logos/`; use the full logo only, never alter or split it, pick the variant by background.
- Use tokens from `packages/frontend/src/brand/brand.css` (`bg-rb-red`, `text-rb-black`, …) instead of hard-coded hex values.
- Do not link Google Fonts; fonts are bundled via `@fontsource`.
- Dashboard pages: read `DATA_VISUALISATION_GUIDELINES.md` and `APPDESIGN.md`. Every page uses the filter pattern (subsection tabs, then filter row with Filter / Reset filters / Default view info buttons via `pages/FilterActions.tsx`, then the "Showing … by …" line). Filters are kept per browser tab session (`hooks/use-session-state.ts`) and a new session starts at the default view. Every filter in the filter menu is multi-select (`pages/MultiSelectFilter.tsx`); none ticked means no restriction.
