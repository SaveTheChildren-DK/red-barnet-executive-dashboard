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
