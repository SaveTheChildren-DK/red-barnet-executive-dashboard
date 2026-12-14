# Data visualisation guidelines

This file holds the rules for charts, tables and numbers in the Red Barnet Executive Dashboard. The brand rules (colours, fonts, logos) are in `BRAND_GUIDELINES.md`.

The same rules are shown on the **Data visualisation guidelines** page in the Admin section.

## Number formatting

- **Thousands separator:** a full stop (`.`), for example `130.062`. Not a comma.
- **Decimal separator:** a comma (`,`), for example `3,6`.
- **Percentages:** a comma decimal and a space before the percent sign, for example `11,4 %`.

## Data labels

- **Data labels use Inter** (`font-data`): values on charts, axis labels and legends. Lato stays the font for titles, text and navigation.

## Colour in charts

- **Data is grey** (`chart-base`, `#999999`). A second series in a stack uses the muted foreground tone.
- **Red is for emphasis only** (`chart-emphasis`): the one series the chart is about (for example the upgrade increase) or a selected value, never every bar. In dark mode it becomes the lighter red `#E97F77`.
- **Positive change is green** (`chart-positive`), negative change is red.
- **Incomplete periods** (the current month, week or year so far) are drawn lighter and marked in the tooltip, so they aren't misread as a drop.

## Interaction

- **Click a bar or point to cross-filter**, as in Power BI: the other visuals highlight that period or amount, and the rest is dimmed.
- **Clear a selection** with the chip at the top, by clicking the value again, or with Escape.
- **Grain buttons** (Year, Month, Week, Day) and an optional from–to date range control all visuals on a dashboard.

## KPI cards

- A KPI shows the total for the chosen dates and the change against **the same dates last year**. With a period selected, it compares with the previous period instead.
- Each KPI and chart has an info tip (ⓘ) that explains the number.

## Periods

- **Count up to yesterday.** Today is incomplete, so every visual, KPI card and comparison stops at the last complete day, never the current day.
- **KPI cards default to year to date:** 1 January this year to yesterday, compared with the same dates the year before (for example 1 Jan – 3 Dec against 1 Jan – 3 Dec last year). If the user picks their own dates, the cards follow those.

## Page filters and default view

Every dashboard page follows the same filter pattern, built with `FilterActions` (`pages/FilterActions.tsx`):

- **Layout, top to bottom:** subsection tabs (when the page has them, for example Overview / Upgrades / Distribution), then the filter row, then the "Showing … by …" line, then the visuals. The "Showing" line always sits below the filter row, never beside it.
- **Filter row:** the view-by buttons and date range on the left, and three icon buttons on the right:
  1. **Filter** opens a menu with the page's extra filters, for example Deal channel. New dimensions are added to this menu. **Every filter allows multiple selections** (a dropdown that opens a checklist; `MultiSelectFilter`); with nothing ticked the page is not restricted by that filter. A badge counts the active filters.
  2. **Reset filters** puts the page back to its default view. It is disabled when the page already is in the default view.
  3. **Default view info** opens an explanation of the default view, including built-in filters such as the fund filter on Single donations. This text is not shown on the page itself.
- **Pages without filters yet** still show the three buttons; the filter menu says there are no extra filters.
- **Filters are remembered per browser tab session** (`useSessionState`, kept in `sessionStorage`). Navigating or leaving the dashboard open for hours keeps them; a new tab or session starts at the default view.
- **New pages** must use this pattern and describe their default view in the info button.

## Info tips

- **Use the semantic model's description.** An info tip for a KPI or chart built on a measure shows the measure's name and its description from the semantic model, read live, unless the user asks for other wording. The app and Power BI then always explain a number the same way.
- **Calculated values** start with one short line on how the app calculates them, followed by the name and description of each measure they use.
- **Visuals built from model columns**, not measures, keep a short written explanation.
- **Missing or wrong descriptions are fixed in the model**, not in the app, so every report benefits.

Further guidelines will be added here as they are agreed.
