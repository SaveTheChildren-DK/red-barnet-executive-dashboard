# Red Barnet brand guidelines (for this app)

Source: Red Barnet / Save the Children *Opdaterede Global Brand Guidelines 2023*
(pages 3–11). Every screen in this app must follow these rules.

Implementation files:

| File | Purpose |
| --- | --- |
| `packages/frontend/src/brand/brand.css` | Tailwind v4 tokens (`rb-*` colors, `font-heading`, `font-body`) and bundled font imports |
| `packages/frontend/src/brand/tokens.ts` | Same values for JS (charts, canvas), plus `chartPalette` and logo paths |
| `packages/frontend/public/brand/logos/` | Approved logo files |

## Logo

- Name: **Red Barnet** (approved Danish translation of Save the Children). Do not use a translated or altered logo without approval.
- Always use the full logo (symbol + wordmark). Never separate them, redraw, recolor, stretch or rotate.
- Wordmark uses Lato.
- Keep clear space around the logo, free of other graphics. It may sit on images if it stays clearly visible.
- Digital exception: the symbol alone may be used when it must fit standard web formats (e.g. favicon). Minimum size **16 × 16 px**.

| Variant | File | Use on |
| --- | --- | --- |
| Color positive (standard) | `red-barnet-horizontal-color.png` | White / light backgrounds |
| Black positive | `red-barnet-horizontal-black.png` | One-colour contexts |
| Color negative | `red-barnet-horizontal-color-negative.png` | Dark backgrounds (red symbol, white wordmark) |
| White negative | `red-barnet-horizontal-white.png` | Red or very dark backgrounds |

Note: the supplied color-negative and white files have white wordmarks and a transparent background, so they are invisible on white. Light grey (`#999999`) is only used as a backdrop to show logo variants, never as a brand surface.
A vertical logo exists in the brand book (for square areas); it has not been supplied yet. Add it to `public/brand/logos/` when available.

## Color

Red is the primary brand color and must dominate. Use hex values below (print: Pantone 485 C red).

**Primary**

| Token | Hex | Notes |
| --- | --- | --- |
| `rb-red` | `#DA291C` | Dominant brand color |
| `rb-white` | `#FFFFFF` | |
| `rb-black` | `#222221` | Limited use; may be tinted down to 50 % for text (not headlines) |

**Digital supplements**

| Token | Hex | Use |
| --- | --- | --- |
| `rb-biscuit-25` | `#F3F2EE` | Differentiate sections of content |
| `rb-dark-grey` | `#4A4F53` | Icons and copy |
| `rb-light-grey` | `#999999` | Icons and copy (secondary) |

**Secondary** (reports, navigation, tables, charts, infographics; supporting role only)

| Token | Hex |
| --- | --- |
| `rb-biscuit` | `#D1CCBD` |
| `rb-plum` | `#9A3324` |
| `rb-orange` | `#FC4C02` |
| `rb-mustard` | `#F2A900` |
| `rb-teal` | `#009CA6` |
| `rb-green` | `#45B383` |
| `rb-pink` | `#F6B0BD` |
| `rb-purple` | `#AE90C3` |

Rules:
- Red is always dominant; secondary colors only supplement it.
- **Never** place large amounts of white text on red backgrounds (poor legibility). Short headings/labels on red are fine.
- Charts: use `chartPalette` order (red, teal, orange, mustard, plum, green, purple, pink, biscuit). Check contrast of text on every fill.
- **Accent tones** may be used for each secondary color: Lighter 80 %, Lighter 60 %, Lighter 40 %, Darker 25 %, Darker 50 %. Use them for chart series, highlights and backgrounds that need more shades than the base palette, and keep text contrast readable.

## Typography

| Role | Font | Weight | Notes |
| --- | --- | --- | --- |
| Headlines | **Oswald** | Medium (500, standard); Regular 400 and Light 300 for secondary headings and large figures | Upper or lower case allowed |
| Everything else | **Lato** | Regular (400, standard); Light 300, SemiBold 600 (labels, table headers, nav), Bold 700, Black 900, plus italics | Subheadings, body, captions, sidebars, chart labels |
| Fallback | Arial | — | Only when brand fonts are technically impossible |
| Data | **Inter** (`font-data`) | Regular 400, Medium 500, SemiBold 600 | Default for data labels in data visualisations (values, axis labels, legends) and for tables and dense numeric visuals, and for the sidebar and top bar; never for headlines or body text. |

Weight usage in the app (bold set): Oswald SemiBold (600) for page titles, Oswald Medium for other headlines; Lato Black (900) for table headers (`th`, global), the active navigation item and key labels; Lato Bold (700) for other navigation; Lato SemiBold (600) for table cells (`td`, global); Lato Medium (500) for subtitles and secondary text. Avoid Light (300) for small text; reserve it for very large figures.

- Use `font-heading` for headlines and `font-body` (default sans) for all other text.
- Fonts are bundled through `@fontsource` packages (Lato SemiBold 600 comes from `lato-font`), not Google's CDN, to comply with GDPR. Do not link to Google Fonts.
- Numbers use tabular lining figures (`font-variant-numeric: tabular-nums lining-nums`, set globally) so columns and KPIs align.

## Icons and charts

- All graphics derive from the brand symbol: friendly, hand-drawn line icons in red (drop, ribbon, cap, tent, cross, pencil, heart, etc.). Prefer stroke icons in `rb-red`.
- Charts use rounded forms and the full secondary palette; label values directly where possible, e.g. a red 89 % segment with teal/orange for the rest.
- Use biscuit tones for tracks and inactive segments (e.g. progress rings).

## Optional design elements

- Text boxes behind headlines are optional. Headline with logo can be left-aligned, or the logo placed at the end of a headline line.
- Section backgrounds may use biscuit tones.

## Do / don't checklist

- Do keep red dominant; do use Oswald for headings and Lato for the rest.
- Don't alter, split or recolor the logo, or use Google-hosted fonts.
- Don't create any new brand colors; derive tints only from the palette above.
