import { useMemo } from 'react';

import { singleBounds, singleTotals, singleTrend, type DateRange, type Grain } from '@/queries';

import { toPeriod, type Period } from '../agreements/periods';
import { iso, keyOf, num, useLoadedGrain, useRows } from '../agreements/use-agreement-data';

export interface SingleBounds {
  today: string;
  first: string;
}

export function useSingleBounds() {
  return useRows(singleBounds(), (rows) => {
    const r = rows[0] ?? {};
    return { today: iso(r.Today), first: iso(r.First) } satisfies SingleBounds;
  });
}

export interface SinglePoint {
  period: Period;
  revenue: number;
}

export function useSingleTrend(grain: Grain, range: DateRange, enabled = true) {
  const query = enabled ? singleTrend(grain, range) : { connection: '', query: '' };
  const result = useRows(query, (rows) => rows);
  const dataGrain = useLoadedGrain(grain, result);
  return useMemo(() => {
    if (!enabled) return { ...result, data: undefined, isLoading: false, error: undefined };
    const points = result.data?.map<SinglePoint>((r) => ({
      period: toPeriod(dataGrain, keyOf(dataGrain, r.$key), iso(r.Start), iso(r.End)),
      revenue: num(r.Revenue),
    }));
    return { ...result, data: points };
  }, [result, dataGrain, enabled]);
}

export function useSingleTotals(range: DateRange) {
  return useRows(singleTotals(range), (rows) => ({
    current: num(rows.find((r) => r.Period === 'Current')?.Revenue),
    previous: num(rows.find((r) => r.Period === 'Previous')?.Revenue),
  }));
}
