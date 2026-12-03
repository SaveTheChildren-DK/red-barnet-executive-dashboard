import boundsQuery from './bounds.dax?raw';
import totalsQuery from './totals.dax?raw';
import trendQuery from './trend.dax?raw';
import { grainColumn, withRange, type DateRange, type Grain } from '../agreements';
import { fundraisingConnection } from '../connection';

/** The model's today and the first day with single-donation revenue. Columns: Today, First. */
export function singleBounds() {
  return { connection: fundraisingConnection, query: boundsQuery };
}

/** Single-donation revenue per period. Columns: grain key, Start, End, Revenue. */
export function singleTrend(grain: Grain, range: DateRange) {
  return {
    connection: fundraisingConnection,
    query: withRange(trendQuery, range).replaceAll('{{GRAIN}}', grainColumn[grain]),
  };
}

/** Single-donation revenue for the whole range ("Current") and one year earlier ("Previous"). */
export function singleTotals(range: DateRange) {
  return { connection: fundraisingConnection, query: withRange(totalsQuery, range) };
}
