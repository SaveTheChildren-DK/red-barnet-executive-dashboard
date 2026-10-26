/** Red Barnet brand tokens, mirrored from brand.css for JS consumers (charts, canvas). */

export const brandColors = {
  primary: {
    red: '#DA291C',
    white: '#FFFFFF',
    black: '#222221',
  },
  digital: {
    biscuit25: '#F3F2EE',
    darkGrey: '#4A4F53',
    lightGrey: '#999999',
  },
  /** Secondary: reports, navigation, tables, charts. */
  secondary: {
    biscuit: '#D1CCBD',
    plum: '#9A3324',
    orange: '#FC4C02',
    mustard: '#F2A900',
    teal: '#009CA6',
    green: '#45B383',
    pink: '#F6B0BD',
    purple: '#AE90C3',
  },
} as const;

/** Ordered series colors for charts: red first, then the secondary colors. */
export const chartPalette = [
  brandColors.primary.red,
  brandColors.secondary.teal,
  brandColors.secondary.orange,
  brandColors.secondary.mustard,
  brandColors.secondary.plum,
  brandColors.secondary.green,
  brandColors.secondary.purple,
  brandColors.secondary.pink,
  brandColors.secondary.biscuit,
] as const;

export const brandFonts = {
  heading: "'Oswald', Arial, sans-serif",
  body: "'Lato', Arial, sans-serif",
  /** Optional: tables and dense data visuals only. */
  data: "'Inter', 'Lato', Arial, sans-serif",
} as const;

export const brandLogos = {
  colorPositive: '/brand/logos/red-barnet-horizontal-color.png',
  blackPositive: '/brand/logos/red-barnet-horizontal-black.png',
  /** Red symbol with white wordmark, for dark or red backgrounds. */
  colorNegative: '/brand/logos/red-barnet-horizontal-color-negative.png',
  whiteNegative: '/brand/logos/red-barnet-horizontal-white.png',
  symbolColor: '/brand/logos/red-barnet-symbol-color.png',
} as const;

/** Accent tones of a brand colour: "lighter" mixes towards white, "darker" towards black. */
export const accentTones = [
  { label: 'Lighter 80 %', mix: 'white', amount: 0.8 },
  { label: 'Lighter 60 %', mix: 'white', amount: 0.6 },
  { label: 'Lighter 40 %', mix: 'white', amount: 0.4 },
  { label: 'Darker 25 %', mix: 'black', amount: 0.25 },
  { label: 'Darker 50 %', mix: 'black', amount: 0.5 },
] as const;

export function accentTints(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return accentTones.map((tone) => {
    const target = tone.mix === 'white' ? 255 : 0;
    const hexOut = channels
      .map((c) => Math.round(c + (target - c) * tone.amount).toString(16).padStart(2, '0'))
      .join('');
    return { label: tone.label, hex: `#${hexOut.toUpperCase()}` };
  });
}
