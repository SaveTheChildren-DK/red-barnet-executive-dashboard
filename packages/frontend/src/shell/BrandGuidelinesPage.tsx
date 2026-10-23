import type { ReactNode } from 'react';

import { brandColors, brandLogos } from '@/brand/tokens';

interface Swatch {
  name: string;
  token: string;
  hex: string;
  note?: string;
  light?: boolean;
}

const primary: Swatch[] = [
  { name: 'Red', token: 'rb-red', hex: brandColors.primary.red, note: 'Dominant brand color' },
  { name: 'White', token: 'rb-white', hex: brandColors.primary.white, light: true },
  { name: 'Black', token: 'rb-black', hex: brandColors.primary.black, note: 'Limited use' },
];

const digital: Swatch[] = [
  { name: 'Biscuit 25 %', token: 'rb-biscuit-25', hex: brandColors.digital.biscuit25, note: 'Separate sections', light: true },
  { name: 'Dark grey', token: 'rb-dark-grey', hex: brandColors.digital.darkGrey, note: 'Icons and copy' },
  { name: 'Light grey', token: 'rb-light-grey', hex: brandColors.digital.lightGrey, note: 'Icons and copy' },
];

const adults: Swatch[] = [
  { name: 'Biscuit', token: 'rb-biscuit', hex: brandColors.secondary.biscuit, light: true },
  { name: 'Plum', token: 'rb-plum', hex: brandColors.secondary.plum },
  { name: 'Orange', token: 'rb-orange', hex: brandColors.secondary.orange },
  { name: 'Mustard', token: 'rb-mustard', hex: brandColors.secondary.mustard, light: true },
  { name: 'Teal', token: 'rb-teal', hex: brandColors.secondary.teal },
];

const children: Swatch[] = [
  { name: 'Green', token: 'rb-green', hex: brandColors.children.green, light: true },
  { name: 'Pink', token: 'rb-pink', hex: brandColors.children.pink, light: true },
  { name: 'Purple', token: 'rb-purple', hex: brandColors.children.purple, light: true },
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
          <div key={s.token} className="overflow-hidden rounded-xl border border-border">
            <div
              className="flex h-20 items-end p-300 text-200 font-bold"
              style={{ backgroundColor: s.hex, color: s.light ? '#222221' : '#ffffff' }}
            >
              {s.name}
            </div>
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
  ['Light 300', 300],
  ['Regular 400', 400],
  ['Medium 500', 500],
  ['SemiBold 600', 600],
  ['Bold 700', 700],
  ['Black 900', 900],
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
          title="Secondary: adult audiences"
          note="Reports, navigation, tables, charts and infographics. Use as a supporting role."
          swatches={adults}
        />
        <SwatchGroup
          title="Secondary: children only"
          note="Only for content aimed at children. Not used in this dashboard."
          swatches={children}
        />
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
        <div className="mt-600 rounded-xl bg-muted p-400">
          <h3 className="text-400 leading-400 font-bold">Optional data font: Inter</h3>
          <p className="mt-100 text-300 text-muted-foreground">
            Lato stays the default. Inter may be used for tables and dense data visuals only (class
            font-data). Never for headlines, navigation or body text.
          </p>
          <p className="font-data mt-300 text-400 font-medium">Inter: Denmark 12 480 · 4 215 300 · +8,4 %</p>
        </div>
        <p className="mt-400 text-300 text-muted-foreground">
          Weights in use: Lato Bold for table headers and the active navigation item, SemiBold for
          other navigation, Medium for table cells, Regular for secondary text. Numbers use tabular
          figures. Arial is the fallback only when brand fonts are technically impossible. Fonts are
          bundled with the app (no Google-hosted fonts) for GDPR compliance.
        </p>
      </Section>

      <Section title="Do and don't">
        <div className="grid gap-400 md:grid-cols-2">
          <ul className="list-disc space-y-100 pl-500 text-300">
            <li>Keep red dominant in every screen.</li>
            <li>Use Oswald for headlines and Lato for everything else.</li>
            <li>Use the chart color order: red, teal, orange, mustard, plum, biscuit.</li>
            <li>Use the full logo and keep clear space around it.</li>
          </ul>
          <ul className="list-disc space-y-100 pl-500 text-300">
            <li>Don't use green, pink or purple (children's content only).</li>
            <li>Don't alter, split or recolor the logo.</li>
            <li>Don't put large amounts of white text on red.</li>
            <li>Don't invent new brand colors or link to Google Fonts.</li>
          </ul>
        </div>
      </Section>
    </div>
  );
}
