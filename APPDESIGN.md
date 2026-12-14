# App design: shell and loading

Reusable design instructions for the app frame (sidebar and top bar) and for loading states. Written for the Red Barnet executive dashboard; to reuse it in another app, keep the structure and swap the brand values.

Brand colours, logos and headline/body fonts live in `BRAND_GUIDELINES.md`. Chart rules live in `DATA_VISUALISATION_GUIDELINES.md`. This file only covers the shell and loading.

## Layout

```
+------+--------------------------------------------+
| logo | APP NAME | Section / Page                 |  top bar, 64px high
+------+--------------------------------------------+
| nav  |                                            |
| rail |  page content                              |
| 80px |                                            |
|      |                                            |
| tools|                                            |
+------+--------------------------------------------+
```

- A fixed navigation rail on the left and a slim top bar. No page-level header controls in the top bar.
- Dark mode is supported everywhere. Every colour comes from a theme token, never a hard-coded value.

## Sidebar (navigation rail)

- **Always the same.** Width 80px (`w-[80px]`). It never expands, collapses or slides in. It also stays visible on small screens.
- **Top:** the brand symbol (colour logo in light mode, single-colour inverted in dark mode).
- **Sections:** one item per section (for example Donors, Donations). Each is an icon with a short label under it. An item links to the first page of its section; the pages of a section are chosen in the page navigator on the page itself.
- **Bottom, top to bottom:**
  1. Admin pages (for example Brand and Visual), shown only to the people allowed to see them. Same icon-over-label style.
  2. Dark / light mode button: the icon only, with no border and no background. A light hover highlight only.
  3. The user's initials in a small round badge (`accent` background, `accent-foreground` text). No separating line above it.
- **No** section headings, "more pages" cards, tooltips or expand buttons.
- **Item design:**
  - Icon 20px (`icon-size-300`), label 11px, medium weight, centred, one line (truncate).
  - Item shape: rounded (`rounded-xl`), `py-200`, no side padding so labels fit.
  - Inactive: `nav-muted` text and icon; hover adds the `hover` surface and `nav` text.
  - Active: `accent` background and `accent-foreground` text. **Same font weight as the others**, no bolder text.
- Labels are set per page with `railLabel` in `shell/pages.ts` (for example `Brand`, `Visual`); the full page name is the link's title and accessible name.

## Top bar

- Height 64px (`h-16`), `card` background, a single bottom border.
- Left to right: **APP NAME** `|` Section `/` **Page**. "App Name" is the name of the app, for example "Executive Dashboard".
  - "APP NAME": 12px, extra bold (800), upper case, wide letter spacing (`tracking-widest`), colour `nav`.
  - `|` separator: `nav-muted`.
  - Section name: 14px, medium (500), `nav-muted`.
  - Current page name: 14px, semibold (600), colour `nav-active` (a darker brand red).
- Nothing on the right of the bar.

## Page filters

Below the page title, every dashboard page lays out: subsection tabs (if any), the filter row (view by, dates, then the Filter, Reset filters and Default view info icon buttons on the right), the "Showing … by …" line, and the visuals. See "Page filters and default view" in `DATA_VISUALISATION_GUIDELINES.md` and use `pages/FilterActions.tsx` and `hooks/use-session-state.ts` for new pages. Filters in the menu are always multi-select (`pages/MultiSelectFilter.tsx`).

## Fonts for the shell

| Where | Font | Notes |
| --- | --- | --- |
| Sidebar and top bar | **Inter** (`font-data`) | Weights loaded: 400, 500, 600, 800. Inter must be imported at 800 for the top-bar title to show extra bold. |
| Page headlines | Oswald | Unchanged. |
| Page body text | Lato | Unchanged. |

Inter is allowed in the shell as an exception to "data labels only". Do not use it for page headlines or body text.

## Shell colours

Defined in `packages/frontend/src/global.css`. Use the tokens (`text-nav`, `text-nav-muted`, `text-nav-active`), not the hex values.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--color-nav` | `#3d4144` | `#d4d4d4` | Top bar title, hover text. Softer than the normal text colour, so the frame is calmer than the content. |
| `--color-nav-muted` | `#6b7074` | `#a0a0a0` | Inactive sidebar items, separators, section name, theme button. |
| `--color-nav-active` | `#b02a1f` | `#ff6b5e` | Current page name in the top bar (a darker brand red; lighter coral in dark mode). |
| `--color-accent` | `#fbe9e7` | `#3d2a28` | Active sidebar item background, user badge. |
| `--color-accent-foreground` | `#9a3324` | `#ff8a7f` | Active sidebar item text and icon. |
| `--color-card` | `#ffffff` | `#2b2b2b` | Sidebar and top bar surfaces. |
| `--color-border` | `#e7e4dc` | `#454545` | Sidebar right edge, top bar bottom edge. |
| `--color-hover` | `#f3f2ee` | `#353535` | Hover highlight. |
| `--color-primary` | `#da291c` | `#da291c` | Brand red. Used for the spinner arc, not for shell text. |

## Loading states

There are three, each for a different situation. Use the right one.

### 1. Page loading: skeleton (`DashboardSkeleton`)

- **When:** a whole dashboard page is waiting for its first data (for example opening Single donations or Agreement donations).
- **What:** grey placeholder shapes in the final layout, so nothing jumps when the data arrives: the view buttons, three KPI cards and a chart card with placeholder bars.
- **Motion:** a soft light sweep across each shape (`.skeleton`, `skeleton-shimmer` in `global.css`, 1.4s). The sweep stops for users who prefer reduced motion; the grey shapes remain.
- **Never** show a white box with a spinner for a whole page.
- Screen readers hear "Loading the dashboard" (`role="status"`).

### 2. Chart loading: spinner (`LoadingVisual`)

- **When:** a single chart or large visual (not a card) is waiting for data, including when it first appears or after switching views.
- **What:** a thin ring (32px, 3px line, `muted` track with a `primary` brand-red arc) centred in the chart area, with a small "Loading" caption in Inter 12px, `muted-foreground`.
- **Motion:** it always spins (`animate-spin`). Do **not** add `motion-reduce:animate-none`: a spinner is the one animation that must keep running, or it looks frozen.
- No box, no border, no "Loading visual" text.

### 3. Refreshing: top progress line

- **When:** a chart already shows data and newer data is loading (for example after changing the date range).
- **What:** a thin brand-red bar sweeping along the top of the card (`dashboard-progress`). The old data stays visible, not replaced.

### KPI cards

While their value loads, KPI cards show a single pulsing grey bar (`animate-pulse`) where the number will be, with the label and info tip already in place.

## Checklist for a new app

1. Add the Inter weights 400, 500, 600 and 800 and the `font-data` family.
2. Add the three nav colour tokens (light and dark) and the `.skeleton` shimmer to `global.css`.
3. Build the 80px rail and the 64px top bar as described; give each page a `railLabel` when its title is too long for the rail.
4. Gate admin pages by email, as in `shell/access.ts`.
5. Use `DashboardSkeleton` for pages, `LoadingVisual` for charts and the top line for refreshes.
6. Replace brand colours (primary red, accent) with the new brand's values; keep the structure.
