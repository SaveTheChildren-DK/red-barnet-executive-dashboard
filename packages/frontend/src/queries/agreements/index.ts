import boundsQuery from './bounds.dax?raw';
import newByAmountQuery from './new-by-amount.dax?raw';
import newTrendQuery from './new-trend.dax?raw';
import paretoQuery from './pareto.dax?raw';
import totalsQuery from './totals.dax?raw';
import trendQuery from './trend.dax?raw';
import { fundraisingConnection } from '../connection';

/** Time grain of the agreement dashboard. */
export type Grain = 'year' | 'month' | 'week' | 'day';

export const grainColumn: Record<Grain, string> = {
  year: "'Date'[Year]",
  month: "'Date'[YearMonth]",
  week: "'Date'[YearWeek]",
  day: "'Date'[Date]",
};

/** An inclusive date range as ISO dates (yyyy-mm-dd). */
export interface DateRange {
  from: string;
  to: string;
}

function daxDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `DATE(${y}, ${m}, ${d})`;
}

export function withRange(query: string, range: DateRange): string {
  return query.replaceAll('{{FROM}}', daxDate(range.from)).replaceAll('{{TO}}', daxDate(range.to));
}

/** The model's today, and the first and last day with agreement revenue. Columns: Today, First, Last. */
export function agreementBounds() {
  return { connection: fundraisingConnection, query: boundsQuery };
}

/**
 * Agreement revenue, upgrades and new agreements per period.
 * Columns: grain key, Start, End, Revenue, Base, New, UpgradeFull, UpgradeIncremental,
 * Upgrades, UpgradeMrr, Upgraded, BaseDonors, NewAgreements.
 */
export function agreementTrend(grain: Grain, range: DateRange) {
  return {
    connection: fundraisingConnection,
    query: withRange(trendQuery, range).replaceAll('{{GRAIN}}', grainColumn[grain]),
  };
}

/** The same values as agreementTrend for the whole range ("Current") and one year earlier ("Previous"). */
export function agreementTotals(range: DateRange) {
  return { connection: fundraisingConnection, query: withRange(totalsQuery, range) };
}

/** Paid agreements active on a date, per monthly amount. Columns: MRR, Agreements. */
export function activeAgreementsByAmount(date: string) {
  return {
    connection: fundraisingConnection,
    query: paretoQuery.replaceAll('{{DATEKEY}}', date.replaceAll('-', '')),
  };
}

/** New agreements started in a range, per monthly amount. Columns: MRR, Agreements. */
export function newAgreementsByAmount(range: DateRange) {
  return { connection: fundraisingConnection, query: withRange(newByAmountQuery, range) };
}

/** New agreements per period with one monthly amount. Columns: grain key, Start, NewAgreements. */
export function newAgreementsTrendForAmount(grain: Grain, range: DateRange, amount: number) {
  return {
    connection: fundraisingConnection,
    query: withRange(newTrendQuery, range)
      .replaceAll('{{GRAIN}}', grainColumn[grain])
      .replaceAll('{{AMOUNT}}', String(amount)),
  };
}
