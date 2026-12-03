import { formatAmount } from '../format';
import type { AmountCount } from './use-agreement-data';

/** Matching key for a monthly amount, so charts and queries agree on fractional amounts. */
export const amountKey = (amount: number) => (Math.round(amount * 100) / 100).toFixed(2);

export interface AmountBar {
  key: string;
  /** null for the "Other amounts" bucket, which can't be selected. */
  amount: number | null;
  label: string;
  count: number;
  value: number;
}

/** Keeps the `limit` biggest amounts by `rank` and folds the rest into "Other amounts". */
export function topAmounts(rows: AmountCount[], limit: number, rank: (r: AmountCount) => number): AmountBar[] {
  const sorted = [...rows].sort((a, b) => rank(b) - rank(a));
  const top = sorted.slice(0, limit).map<AmountBar>((r) => ({
    key: amountKey(r.amount),
    amount: r.amount,
    label: formatAmount(r.amount),
    count: r.count,
    value: r.amount * r.count,
  }));
  const rest = sorted.slice(limit);
  if (rest.length > 0) {
    top.push({
      key: 'other',
      amount: null,
      label: `Other (${rest.length})`,
      count: rest.reduce((s, r) => s + r.count, 0),
      value: rest.reduce((s, r) => s + r.amount * r.count, 0),
    });
  }
  return top;
}

export interface ParetoStats {
  agreements: number;
  monthlyValue: number;
  average: number;
  /** Share of monthly value from the 20 % of agreements with the highest amounts. */
  top20Share: number;
  /** Share of agreements, highest amounts first, needed to reach 80 % of the monthly value. */
  agreementsFor80: number;
}

export function paretoStats(rows: AmountCount[]): ParetoStats {
  const sorted = [...rows].sort((a, b) => b.amount - a.amount);
  const agreements = sorted.reduce((s, r) => s + r.count, 0);
  const monthlyValue = sorted.reduce((s, r) => s + r.amount * r.count, 0);

  let left = agreements * 0.2;
  let top20 = 0;
  for (const r of sorted) {
    const take = Math.min(r.count, left);
    top20 += take * r.amount;
    left -= take;
    if (left <= 0) break;
  }

  let needed = monthlyValue * 0.8;
  let count80 = 0;
  for (const r of sorted) {
    const value = r.amount * r.count;
    if (value >= needed) {
      count80 += needed / r.amount;
      break;
    }
    count80 += r.count;
    needed -= value;
  }

  return {
    agreements,
    monthlyValue,
    average: agreements ? monthlyValue / agreements : 0,
    top20Share: monthlyValue ? (top20 / monthlyValue) * 100 : 0,
    agreementsFor80: agreements ? (count80 / agreements) * 100 : 0,
  };
}
