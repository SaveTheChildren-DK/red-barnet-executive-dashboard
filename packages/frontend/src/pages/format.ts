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

const oneDecimal = new Intl.NumberFormat('da-DK', { maximumFractionDigits: 1 });

/** Short label for axes and dense bars: "10,6 mio.", "352k", "940". */
export function formatShort(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${oneDecimal.format(value / 1_000_000)} mio.`;
  if (abs >= 10_000) return `${numberFormat.format(Math.round(value / 1000))}k`;
  if (abs >= 1000) return `${oneDecimal.format(value / 1000)}k`;
  return oneDecimal.format(value);
}

/** Kroner for headline numbers: "120,6 mio. kr." from a million, otherwise "352.464 kr.". */
export function formatKroner(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `${oneDecimal.format(value / 1_000_000)} mio. kr.`;
  return `${numberFormat.format(Math.round(value))} kr.`;
}

const threeDecimals = new Intl.NumberFormat('da-DK', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

/** Kroner for chart tooltips: "3,912 mio. kr." from a million, otherwise "352.464 kr.". */
export function formatKronerPrecise(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `${threeDecimals.format(value / 1_000_000)} mio. kr.`;
  return formatKroner(value);
}

/** Kroner with one decimal for averages: "32,4 kr.". */
export function formatKronerDecimal(value: number): string {
  return `${oneDecimal.format(value)} kr.`;
}

/** Monthly amount label: "125 kr." (rounded to two decimals when not whole). */
export function formatAmount(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return `${new Intl.NumberFormat('da-DK', { maximumFractionDigits: 2 }).format(rounded)} kr.`;
}
