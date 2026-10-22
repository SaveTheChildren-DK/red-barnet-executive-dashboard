import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';

import { ThemeToggle } from './ThemeToggle';

// Temporary comparison page at #/font-sample. Remove once the table font is decided.

const rows = [
  ['Denmark', '12 480', '4 215 300', '+8,4 %'],
  ['Sweden', '9 802', '3 190 750', '+3,1 %'],
  ['Norway', '7 315', '2 876 120', '-1,2 %'],
  ['Finland', '3 944', '1 204 980', '+12,7 %'],
];

const headers = ['Market', 'Donors', 'Income (DKK)', 'Change'];

function SampleTable({ title, fontClass, headClass, numClass }: {
  title: string;
  fontClass: string;
  headClass: string;
  numClass: string;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-500">
      <h2 className="mb-400 text-500 leading-500">{title}</h2>
      <div className={fontClass}>
        <p className="text-200 text-muted-foreground uppercase">Active donors</p>
        <p className={`mt-100 mb-400 text-hero-900 leading-hero-900 ${numClass}`}>41 290</p>
        <table className="w-full text-left text-300">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              {headers.map((h, i) => (
                <th key={h} className={`py-200 ${headClass} ${i > 0 ? 'text-right' : ''}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b border-border last:border-0">
                {r.map((c, i) => (
                  <td key={i} className={`py-300 ${i > 0 ? 'text-right' : ''}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function FontSample() {
  return (
    <div className="min-h-full bg-background p-600 text-foreground">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex items-center justify-between">
          <h1 className="text-hero-800 uppercase">Font sample</h1>
          <div className="flex items-center gap-400">
            <a href="#/" className="text-300 underline">
              Back to dashboard
            </a>
            <ThemeToggle />
          </div>
        </div>
        <p className="mt-100 mb-600 text-muted-foreground">
          Same table, two font setups. Toggle dark mode to compare both.
        </p>

        <div className="mb-600 rounded-2xl border border-border bg-card p-500">
          <h2 className="mb-300 text-500">Weights available</h2>
          <p className="font-heading text-500 font-light">Oswald Light 300 · Executive overview</p>
          <p className="font-heading text-500 font-normal">Oswald Regular 400 · Executive overview</p>
          <p className="font-heading text-500 font-medium">Oswald Medium 500 · Executive overview</p>
          <p className="mt-300 text-400 font-light">Lato Light 300 · 1 234 567,89</p>
          <p className="text-400 font-normal">Lato Regular 400 · 1 234 567,89</p>
          <p className="text-400 font-semibold">Lato SemiBold 600 · 1 234 567,89</p>
          <p className="text-400 font-bold">Lato Bold 700 · 1 234 567,89</p>
        </div>

        <div className="grid gap-600 lg:grid-cols-2">
          <SampleTable
            title="A. Lato + Oswald (brand)"
            fontClass="font-body"
            headClass="font-semibold"
            numClass="font-heading font-medium"
          />
          <SampleTable
            title="B. Inter (tables only)"
            fontClass="font-[Inter,Arial,sans-serif]"
            headClass="font-semibold"
            numClass="font-[Inter,Arial,sans-serif] font-semibold tracking-tight"
          />
        </div>
      </div>
    </div>
  );
}
