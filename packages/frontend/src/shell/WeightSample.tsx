import { ThemeToggle } from './ThemeToggle';
import { dashboardPages } from './pages';

// Temporary comparison page at #/weight-sample. Remove once the weights are decided.

interface Weights {
  title: string;
  subtitle: string;
  navActive: string;
  nav: string;
  label: string;
  muted: string;
  th: string;
  td: string;
}

const current: Weights = {
  title: 'font-normal',
  subtitle: 'font-light',
  navActive: 'font-semibold',
  nav: 'font-semibold',
  label: 'font-semibold',
  muted: 'font-light text-muted-foreground',
  th: 'font-semibold',
  td: 'font-normal',
};

const bolder: Weights = {
  title: 'font-medium',
  subtitle: 'font-normal',
  navActive: 'font-bold',
  nav: 'font-semibold',
  label: 'font-bold',
  muted: 'font-normal text-muted-foreground',
  th: 'font-bold',
  td: 'font-medium',
};

const rows = [
  ['Denmark', '12 480', '4 215 300', '+8,4 %'],
  ['Sweden', '9 802', '3 190 750', '+3,1 %'],
  ['Norway', '7 315', '2 876 120', '-1,2 %'],
];
const headers = ['Market', 'Donors', 'Income (DKK)', 'Change'];

function Panel({ name, w }: { name: string; w: Weights }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-500">
      <h2 className="mb-400 text-500 leading-500">{name}</h2>

      <h3 className={`text-hero-700 uppercase tracking-wide ${w.title}`}>Regular donors</h3>
      <p className={`mt-100 mb-500 text-400 ${w.subtitle} text-muted-foreground`}>
        Monthly and recurring supporters.
      </p>

      <p className={`mb-200 text-200 tracking-wider uppercase ${w.muted}`}>Fundraising</p>
      <ul className="mb-500 flex flex-col gap-100">
        {dashboardPages.map((p, i) => {
          const Icon = p.icon;
          return (
            <li
              key={p.slug}
              className={`flex items-center gap-300 rounded-lg px-300 py-300 text-300 ${
                i === 0
                  ? `bg-accent text-accent-foreground ${w.navActive}`
                  : `text-muted-foreground ${w.nav}`
              }`}
            >
              <Icon className="icon-size-300" />
              {p.title}
            </li>
          );
        })}
      </ul>

      <div className="mb-500 flex items-center gap-300">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-200 font-bold text-accent-foreground">
          AW
        </span>
        <div>
          <p className={`text-300 ${w.label}`}>Anna Wagner</p>
          <p className={`text-200 ${w.muted}`}>anna.wagner@redbarnet.dk</p>
        </div>
      </div>

      <p className={`text-200 uppercase ${w.muted}`}>Active donors</p>
      <p className="mb-300 font-heading text-hero-900 leading-hero-900 font-medium">41 290</p>
      <table className="w-full text-left text-300">
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            {headers.map((h, i) => (
              <th key={h} className={`py-200 ${w.th} ${i > 0 ? 'text-right' : ''}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-b border-border last:border-0">
              {r.map((c, i) => (
                <td key={i} className={`py-300 ${w.td} ${i > 0 ? 'text-right' : ''}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function WeightSample() {
  return (
    <div className="h-full overflow-y-auto bg-background p-600 text-foreground">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex items-center justify-between">
          <h1 className="text-hero-800 uppercase">Weight sample</h1>
          <div className="flex items-center gap-400">
            <a href="#/" className="text-300 font-semibold underline">
              Back to dashboard
            </a>
            <ThemeToggle />
          </div>
        </div>
        <p className="mt-100 mb-600 text-muted-foreground">
          Same elements with the current weights (A) and a bolder set (B). Toggle dark mode to compare.
        </p>
        <div className="grid gap-600 lg:grid-cols-2">
          <Panel name="A. Current (Light subtitles and labels)" w={current} />
          <Panel name="B. Bolder (Regular and Medium instead of Light)" w={bolder} />
        </div>
      </div>
    </div>
  );
}
