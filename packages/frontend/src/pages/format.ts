const numberFormat = new Intl.NumberFormat('da-DK');
const percentFormat = new Intl.NumberFormat('da-DK', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Danish number: 83.226 */
export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** Danish percentage: 11,4 % */
export function formatPercent(value: number): string {
  return `${percentFormat.format(value)} %`;
}

/** Thousands as "75.8k" for dense labels. */
export function formatCompact(value: number): string {
  return `${(value / 1000).toFixed(1)}k`;
}

/** Millions as "3,6 mio." for revenue labels. */
export function formatMillions(value: number): string {
  return `${(value / 1_000_000).toFixed(1).replace('.', ',')} mio.`;
}
