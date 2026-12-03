import type { SemanticModelQueryResult } from '@microsoft/rayfin-connector-fabric-semanticmodel';
import { useMemo, useState } from 'react';

import { useSemanticModelQuery } from '@/hooks/use-semantic-model-query';
import {
  activeAgreementsByAmount,
  agreementBounds,
  agreementTotals,
  agreementTrend,
  newAgreementsByAmount,
  newAgreementsTrendForAmount,
  type DateRange,
  type Grain,
} from '@/queries';

import { toPeriod, type Period } from './periods';

export type Row = Record<string, unknown>;

/** Strips "Table[Column]" and "[Measure]" down to "Column" / "Measure". */
function shortName(name: string): string {
  const match = /\[([^\]]+)\]$/.exec(name);
  return match ? match[1] : name;
}

export interface Loaded<T> {
  data: T | undefined;
  /** A newer query is running; `data` may belong to the previous filters. */
  isLoading: boolean;
  error: string | undefined;
}

/** Runs a query and maps its rows, keyed by short column name, plus the first column as `$key`. */
export function useRows<T>(
  query: { connection: string; query: string },
  map: (rows: Row[]) => T
): Loaded<T> {
  const { data, isLoading, error } = useSemanticModelQuery(query);
  return useMemo(() => {
    if (error) return { data: undefined, isLoading, error: error.message };
    const result = data as SemanticModelQueryResult | undefined;
    if (result?.status === 'error') {
      return { data: undefined, isLoading, error: result.error.message ?? 'The query failed.' };
    }
    if (result?.status !== 'success') return { data: undefined, isLoading: true, error: undefined };
    const names = result.table.columns.map((c) => shortName(c.name));
    const rows = result.table.rows.map((values) => {
      const row: Row = { $key: values[0] };
      names.forEach((n, i) => (row[n] = values[i]));
      return row;
    });
    return { data: map(rows), isLoading, error: undefined };
    // `map` is a stable module-level function at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, isLoading, error]);
}

export const num = (v: unknown) => (v == null || v === '' ? 0 : Number(v));
export const iso = (v: unknown) => String(v ?? '').slice(0, 10);

export interface Bounds {
  today: string;
  first: string;
  last: string;
}

export function useBounds() {
  return useRows(agreementBounds(), (rows) => {
    const r = rows[0] ?? {};
    return { today: iso(r.Today), first: iso(r.First), last: iso(r.Last) } satisfies Bounds;
  });
}

export interface Measures {
  revenue: number;
  base: number;
  newRevenue: number;
  upgradeFull: number;
  upgradeIncremental: number;
  upgrades: number;
  upgradeMrr: number;
  upgraded: number;
  baseDonors: number;
  newAgreements: number;
}

function toMeasures(r: Row): Measures {
  return {
    revenue: num(r.Revenue),
    base: num(r.Base),
    newRevenue: num(r.New),
    upgradeFull: num(r.UpgradeFull),
    upgradeIncremental: num(r.UpgradeIncremental),
    upgrades: num(r.Upgrades),
    upgradeMrr: num(r.UpgradeMrr),
    upgraded: num(r.Upgraded),
    baseDonors: num(r.BaseDonors),
    newAgreements: num(r.NewAgreements),
  };
}

/** Average monthly increase per upgrade, in kroner. */
export const averageUpgrade = (m: Measures) => (m.upgrades ? m.upgradeMrr / m.upgrades : 0);
/** Upgraded donors as a percentage of the base. */
export const upgradeShare = (m: Measures) => (m.baseDonors ? (m.upgraded / m.baseDonors) * 100 : 0);

export interface TrendPoint extends Measures {
  period: Period;
}

export function keyOf(grain: Grain, value: unknown): string {
  return grain === 'day' ? iso(value) : String(value);
}

export function useTrend(grain: Grain, range: DateRange, enabled = true) {
  const query = enabled ? agreementTrend(grain, range) : { connection: '', query: '' };
  const result = useRows(query, (rows) => rows);
  const dataGrain = useLoadedGrain(grain, result);
  return useMemo(() => {
    if (!enabled) return { ...result, data: undefined, isLoading: false, error: undefined };
    const points = result.data?.map<TrendPoint>((r) => ({
      period: toPeriod(dataGrain, keyOf(dataGrain, r.$key), iso(r.Start), iso(r.End)),
      ...toMeasures(r),
    }));
    return { ...result, data: points };
  }, [result, dataGrain, enabled]);
}

/**
 * The grain the shown rows were loaded for. While a new grain loads, the previous rows stay on
 * screen and must keep being labelled with their own grain, or e.g. week keys get read as months.
 */
export function useLoadedGrain(grain: Grain, result: Loaded<unknown>): Grain {
  const [loaded, setLoaded] = useState(grain);
  if (loaded !== grain && (!result.isLoading || !result.data)) setLoaded(grain);
  return result.isLoading && result.data ? loaded : grain;
}

export function useTotals(range: DateRange) {
  return useRows(agreementTotals(range), (rows) => {
    const find = (p: string) => rows.find((r) => r.Period === p);
    const current = find('Current');
    const previous = find('Previous');
    return {
      current: current ? toMeasures(current) : undefined,
      previous: previous ? toMeasures(previous) : undefined,
    };
  });
}

export interface AmountCount {
  amount: number;
  count: number;
}

const toAmounts = (rows: Row[]): AmountCount[] =>
  rows
    .map((r) => ({ amount: num(r.MRR), count: num(r.Agreements) }))
    .filter((r) => r.count > 0);

/** Active paid agreements per monthly amount on a date. */
export function useActiveByAmount(date: string) {
  return useRows(activeAgreementsByAmount(date), toAmounts);
}

/** New agreements per monthly amount in a range. Pass `null` to skip the query. */
export function useNewByAmount(range: DateRange | null) {
  const query = range ? newAgreementsByAmount(range) : { connection: '', query: '' };
  const result = useRows(query, toAmounts);
  return range ? result : { data: undefined, isLoading: false, error: undefined };
}

/** New agreements per period for one monthly amount. Pass `null` to skip the query. */
export function useNewTrendForAmount(grain: Grain, range: DateRange, amount: number | null) {
  const query =
    amount === null
      ? { connection: '', query: '' }
      : newAgreementsTrendForAmount(grain, range, amount);
  const result = useRows(query, (rows) => {
    const counts = new Map<string, number>();
    rows.forEach((r) => counts.set(keyOf(grain, r.$key), num(r.NewAgreements)));
    return counts;
  });
  return amount === null ? { data: undefined, isLoading: false, error: undefined } : result;
}
