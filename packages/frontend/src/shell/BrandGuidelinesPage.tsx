import type { ReactNode } from 'react';

import { accentTints, brandColors, brandLogos } from '@/brand/tokens';

interface Swatch {
  name: string;
  token: string;
  hex: string;
  note?: string;
  light?: boolean;
  accents?: boolean;
}

function isLightHex(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

const primary: Swatch[] = [
  { name: 'Red', token: 'rb-red', hex: brandColors.primary.red, note: 'Dominant brand color', accents: true },
  { name: 'White', token: 'rb-white', hex: brandColors.primary.white, light: true },
  { name: 'Black', token: 'rb-black', hex: brandColors.primary.black, note: 'Limited use' },
];

const digital: Swatch[] = [
  { name: 'Biscuit 25 %', token: 'rb-biscuit-25', hex: brandColors.digital.biscuit25, note: 'Separate sections', light: true },
  { name: 'Dark grey', token: 'rb-dark-grey', hex: brandColors.digital.darkGrey, note: 'Icons and copy' },
  { name: 'Light grey', token: 'rb-light-grey', hex: brandColors.digital.lightGrey, note: 'Icons and copy' },
];

const secondary: Swatch[] = [
  { name: 'Biscuit', token: 'rb-biscuit', hex: brandColors.secondary.biscuit, light: true, accents: true },
  { name: 'Plum', token: 'rb-plum', hex: brandColors.secondary.plum, accents: true },
  { name: 'Orange', token: 'rb-orange', hex: brandColors.secondary.orange, accents: true },
  { name: 'Mustard', token: 'rb-mustard', hex: brandColors.secondary.mustard, light: true, accents: true },
  { name: 'Teal', token: 'rb-teal', hex: brandColors.secondary.teal, accents: true },
  { name: 'Green', token: 'rb-green', hex: brandColors.secondary.green, light: true, accents: true },
  { name: 'Pink', token: 'rb-pink', hex: brandColors.secondary.pink, light: true, accents: true },
  { name: 'Purple', token: 'rb-purple', hex: brandColors.secondary.purple, light: true, accents: true },
];

const logos = [
  { name: 'Color positive', src: brandLogos.colorPositive, bg: '#ffffff', use: 'White or light backgrounds' },
  { name: 'Black positive', src: brandLogos.blackPositive, bg: '#f3f2ee', use: 'One-color contexts' },
  { name: 'Color negative', src: brandLogos.colorNegative, bg: '#222221', use: 'Dark backgrounds (dark mode)' },
  { name: 'White negative', src: brandLogos.whiteNegative, bg: '#4a4f53', use: 'Dark or photographic backgrounds' },
];

function Section({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-600">
      <h2 className="text-600 leading-600 uppercase">{title}</h2>
      {intro && <p className="mt-100 max-w-3xl text-300 text-muted-foreground">{intro}</p>}
      <div className="mt-500">{children}</div>
    </section>
  );
}

function SwatchGroup({ title, note, swatches }: { title: string; note?: string; swatches: Swatch[] }) {
  return (
    <div className="mt-500 first:mt-0">
      <h3 className="text-400 leading-400 font-bold">{title}</h3>
      {note && <p className="mt-100 mb-300 text-300 text-muted-foreground">{note}</p>}
      <div className="grid grid-cols-2 gap-300 sm:grid-cols-3 lg:grid-cols-5">
        {swatches.map((s) => (
          <div key={s.token} className="group relative rounded-xl border border-border">
            <div
              className="flex h-20 items-end rounded-t-xl p-300 text-200 font-bold"
              style={{ backgroundColor: s.hex, color: s.light ? '#222221' : '#ffffff' }}
            >
              {s.name}
            </div>
            {s.accents && (
              <div className="invisible absolute top-0 left-full z-20 ml-200 w-56 rounded-xl border border-border bg-card p-300 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100">
                <p className="mb-200 text-200 font-bold">{s.name} accents</p>
                <div className="flex flex-col gap-100">
                  {accentTints(s.hex).map((t) => (
                    <div
                      key={t.label}
                      className="flex items-center justify-between rounded-lg px-300 py-200 text-200 font-bold"
                      style={{ backgroundColor: t.hex, color: isLightHex(t.hex) ? '#222221' : '#ffffff' }}
                    >
                      <span>{t.label}</span>
                      <span className="font-data tabular-nums">{t.hex}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="p-300 text-200">
              <p className="font-bold uppercase">{s.hex}</p>
              <p className="text-muted-foreground">{s.token}</p>
              {s.note && <p className="mt-100 text-muted-foreground">{s.note}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const lato = [
  ['Black 900', 900],
  ['Bold 700', 700],
  ['SemiBold 600', 600],
  ['Medium 500', 500],
  ['Regular 400', 400],
  ['Light 300', 300],
] as const;

/** Brand guidelines reference. Shown only to the users listed in access.ts. */
export function BrandGuidelinesPage() {
  return (
    <div className="mt-600 flex flex-col gap-600">
      <Section
        title="Logo"
        intro="Always use the full Red Barnet logo (symbol and wordmark). Never separate, redraw, recolor, stretch or rotate it. Keep clear space around it. The symbol alone may be used only for digital formats such as the favicon (minimum 16 × 16 px)."
      >
        <div className="grid gap-400 sm:grid-cols-2">
          {logos.map((l) => (
            <figure key={l.name} className="overflow-hidden rounded-xl border border-border">
              <div className="flex items-center justify-center p-400" style={{ backgroundColor: l.bg }}>
                <img src={l.src} alt={`Red Barnet logo, ${l.name}`} className="h-24 w-auto" />
              </div>
              <figcaption className="p-300 text-200">
                <span className="font-bold">{l.name}</span>
                <span className="text-muted-foreground"> · {l.use}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-400 text-300 text-muted-foreground">
          The app switches automatically: color positive in light mode, color negative in dark mode.
        </p>
      </Section>

      <Section
        title="Colors"
        intro="Red is the primary brand color and must dominate. The secondary colors only support it. Avoid large amounts of white text on red backgrounds."
      >
        <SwatchGroup title="Primary" swatches={primary} />
        <SwatchGroup title="Digital supplements" swatches={digital} />
        <SwatchGroup
          title="Secondary"
          note="Reports, navigation, tables, charts and infographics. Use in a supporting role."
          swatches={secondary}
        />
        <div className="mt-500 rounded-xl border border-border p-300 text-300">
          <p className="font-bold">Accent tones</p>
          <p className="mt-100 text-muted-foreground">
            Each secondary color may also be used in five accent tones: Lighter 80 %, Lighter 60 %, Lighter 40 %,
            Darker 25 % and Darker 50 %. Hover a secondary color above to see its accents.
          </p>
        </div>
      </Section>

      <Section title="Typography">
        <div className="grid gap-600 lg:grid-cols-2">
          <div>
            <h3 className="text-400 leading-400 font-bold">Headlines: Oswald</h3>
            <p className="mt-100 mb-300 text-300 text-muted-foreground">
              Medium is the standard. Regular and Light for secondary headings. Upper or lower case.
            </p>
            <p className="font-heading text-hero-900 leading-hero-900 font-medium uppercase">Oswald Medium</p>
            <p className="font-heading text-600 font-normal uppercase">Oswald Regular</p>
            <p className="font-heading text-600 font-light uppercase">Oswald Light</p>
          </div>
          <div>
            <h3 className="text-400 leading-400 font-bold">Everything else: Lato</h3>
            <p className="mt-100 mb-300 text-300 text-muted-foreground">
              Regular is the standard. Subheadings, body text, captions, navigation and labels.
            </p>
            <ul className="flex flex-col gap-100">
              {lato.map(([label, weight]) => (
                <li key={label} className="text-500" style={{ fontWeight: weight }}>
                  {label}: Red Barnet 1 234 567
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-400 text-300 text-muted-foreground">
          Weights in use: Lato Black for table headers, labels and the active navigation item, Bold
          for other navigation, SemiBold for table cells, Medium for secondary text, Oswald
          SemiBold for page titles. Numbers use tabular
          figures. Arial is the fallback only when brand fonts are technically impossible. Fonts are
          bundled with the app (no Google-hosted fonts) for GDPR compliance.
        </p>
      </Section>

      <Section
        title="Inter"
        intro="The default font for data labels in data visualisations (values, axis labels and legends). Lato stays the default for everything else."
      >
        <div className="grid gap-600 lg:grid-cols-2">
          <div>
            <h3 className="text-400 leading-400 font-bold">Data labels: Inter</h3>
            <p className="mt-100 mb-300 text-300 text-muted-foreground">
              Use Inter for data labels in charts, in tables and dense numeric visuals, and in the sidebar and top bar (class font-data).
              Never for headlines, navigation or body text.
            </p>
            <p className="font-data text-500 font-medium">Denmark 12 480 · 4 215 300 · +8,4 %</p>
          </div>
          <div>
            <h3 className="text-400 leading-400 font-bold">Weights</h3>
            <ul className="mt-100 flex flex-col gap-100 font-data text-400">
              {[
                ['Bold 700', 700],
                ['SemiBold 600', 600],
                ['Medium 500', 500],
                ['Regular 400', 400],
              ].map(([label, weight]) => (
                <li key={label} style={{ fontWeight: weight }}>
                  {label}: 12 480 · 4 215 300
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-600 overflow-x-auto rounded-xl border border-border">
          <table className="font-data w-full text-300 tabular-nums">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="px-400 py-200 text-left font-semibold">Month</th>
                <th className="px-400 py-200 text-right font-semibold">Regular donors</th>
                <th className="px-400 py-200 text-right font-semibold">Revenue</th>
                <th className="px-400 py-200 text-right font-semibold">Change</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Aug 2026', '81 612', 'DKK 4 215 300', '+1,4 %'],
                ['Sep 2026', '82 140', 'DKK 4 302 800', '+0,6 %'],
                ['Oct 2026', '83 184', 'DKK 4 418 150', '+1,3 %'],
              ].map((row) => (
                <tr key={row[0]} className="border-t border-border">
                  <td className="px-400 py-200 text-left font-medium">{row[0]}</td>
                  <td className="px-400 py-200 text-right">{row[1]}</td>
                  <td className="px-400 py-200 text-right">{row[2]}</td>
                  <td className="px-400 py-200 text-right font-semibold">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Do and don't">

        <div className="grid gap-400 md:grid-cols-2">
          <ul className="list-disc space-y-100 pl-500 text-300">
            <li>Keep red dominant in every screen.</li>
            <li>Use Oswald for headlines and Lato for everything else.</li>
            <li>Use the chart color order: red, teal, orange, mustard, plum, green, purple, pink, biscuit.</li>
            <li>Use the full logo and keep clear space around it.</li>
          </ul>
          <ul className="list-disc space-y-100 pl-500 text-300">
            <li>Don't alter, split or recolor the logo.</li>
            <li>Don't put large amounts of white text on red.</li>
            <li>Don't invent new brand colors or link to Google Fonts.</li>
          </ul>
        </div>
      </Section>
    </div>
  );
}
