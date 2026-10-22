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
  /** Adult audiences: reports, navigation, tables, charts. */
  secondary: {
    biscuit: '#D1CCBD',
    plum: '#9A3324',
    orange: '#FC4C02',
    mustard: '#F2A900',
    teal: '#009CA6',
  },
  /** Children's content only. Never use in an executive dashboard. */
  children: {
    green: '#45B383',
    pink: '#F6B0BD',
    purple: '#AE90C3',
  },
} as const;

/** Ordered series colors for charts: red first, then adult secondary colors. */
export const chartPalette = [
  brandColors.primary.red,
  brandColors.secondary.teal,
  brandColors.secondary.orange,
  brandColors.secondary.mustard,
  brandColors.secondary.plum,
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
} as const;
