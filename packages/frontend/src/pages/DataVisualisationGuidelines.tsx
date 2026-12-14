const rules = [
  {
    title: 'Number formatting',
    items: [
      'Thousands are separated with a full stop, for example 130.062.',
      'Decimals and percentages use a comma, for example 11,4 %.',
    ],
  },
  {
    title: 'Data labels',
    items: [
      'Data labels use Inter (font-data): values on charts, axis labels and legends.',
      'Titles, text and navigation stay in Lato.',
    ],
  },
  {
    title: 'Colour in charts',
    items: [
      'Data is grey (chart-base). A second series in a stack uses the muted foreground tone.',
      'Red is for emphasis only: the one series a chart is about, or a highlighted value. In dark mode it is the lighter red #E97F77.',
      'Positive change is green, negative change is red.',
      'Incomplete periods, such as the current month so far, are drawn lighter and marked in the tooltip.',
    ],
  },
  {
    title: 'Interaction',
    items: [
      'Click a bar or point to cross-filter the other visuals, as in Power BI.',
      'Clear a selection with the chip at the top, by clicking the value again, or with Escape.',
      'Grain buttons (Year, Month, Week, Day) and an optional date range control every visual on a dashboard.',
    ],
  },
  {
    title: 'KPI cards',
    items: [
      'A KPI shows the total for the chosen dates and the change against the same dates last year.',
      'With a period selected, the KPI compares with the previous period instead.',
      'Each KPI and chart has an info tip (ⓘ) that explains the number.',
    ],
  },
  {
    title: 'Periods',
    items: [
      'Count up to yesterday. Today is incomplete, so every visual, KPI card and comparison stops at the last complete day.',
      'KPI cards default to year to date: 1 January this year to yesterday, compared with the same dates the year before.',
      'If the user picks their own dates, the KPI cards follow those.',
    ],
  },
  {
    title: 'Page filters and default view',
    items: [
      'Order on every page: subsection tabs (when present), then the filter row, then the "Showing … by …" line, then the visuals. The "Showing" line always sits below the filter row.',
      'The right side of the filter row has three icon buttons: Filter (a menu with extra filters such as Deal channel, with a badge for active filters), Reset filters (back to the default view) and Default view info (explains the built-in filters, such as the fund filter).',
      'Every filter in the filter menu allows multiple selections (a dropdown that opens a checklist). With nothing ticked, the page is not restricted by that filter.',
      'Pages without extra filters still show the three buttons.',
      'Filters are remembered for the browser tab session, so they survive navigation and long idle time. A new session starts at the default view.',
      'New pages follow this pattern and describe their default view in the info button.',
    ],
  },
  {
    title: 'Info tips',
    items: [
      'An info tip for a measure shows its name and its description from the semantic model, read live, unless the user asks for other wording.',
      'Calculated values start with one short line on how they are calculated, then the description of each measure they use.',
      'Visuals built from model columns, not measures, keep a short written explanation.',
      'Missing or wrong descriptions are fixed in the semantic model, not in the app.',
    ],
  },
];

export function DataVisualisationGuidelines() {
  return (
    <div className="space-y-500">
      {rules.map((rule) => (
        <section key={rule.title} className="rounded-2xl border border-border bg-background p-500">
          <h2 className="text-500 leading-500 font-semibold uppercase">{rule.title}</h2>
          <ul className="mt-300 list-disc space-y-100 pl-500 text-300 leading-300 text-muted-foreground">
            {rule.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
