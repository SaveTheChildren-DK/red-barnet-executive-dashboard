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
