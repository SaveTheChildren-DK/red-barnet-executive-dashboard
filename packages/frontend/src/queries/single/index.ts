import boundsQuery from './bounds.dax?raw';
import channelsQuery from './channels.dax?raw';
import totalsQuery from './totals.dax?raw';
import trendQuery from './trend.dax?raw';
import { grainColumn, withRange, type DateRange, type Grain } from '../agreements';
import { fundraisingConnection } from '../connection';

/** DAX condition on 'Deal Channel' for the page's channel filter; null means all channels. */
function channelCondition(channel: string | null): string {
  return channel === null ? 'TRUE()' : `'Deal Channel'[Deal Channel] = "${channel.replaceAll('"', '""')}"`;
}

/** Deal channels that have single-donation revenue. Column: Deal Channel. */
export function singleChannels() {
  return { connection: fundraisingConnection, query: channelsQuery };
}

/** The model's today and the first day with single-donation revenue. Columns: Today, First. */
export function singleBounds() {
  return { connection: fundraisingConnection, query: boundsQuery };
}

/** Single-donation revenue per period. Columns: grain key, Start, End, Revenue. */
export function singleTrend(grain: Grain, range: DateRange, channel: string | null = null) {
  return {
    connection: fundraisingConnection,
    query: withRange(trendQuery, range)
      .replaceAll('{{GRAIN}}', grainColumn[grain])
      .replaceAll('{{CHANNEL}}', channelCondition(channel)),
  };
}

/** Single-donation revenue for the whole range ("Current") and one year earlier ("Previous"). */
export function singleTotals(range: DateRange, channel: string | null = null) {
  return {
    connection: fundraisingConnection,
    query: withRange(totalsQuery, range).replaceAll('{{CHANNEL}}', channelCondition(channel)),
  };
}
