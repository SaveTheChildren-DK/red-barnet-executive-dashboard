import { useMemo } from 'react';

import { singleBounds, singleChannels, singleTotals, singleTrend, type DateRange, type Grain } from '@/queries';

import { toPeriod, type Period } from '../agreements/periods';
import { grainOfRow, iso, keyOf, num, useRows } from '../agreements/use-agreement-data';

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

export function useSingleChannels() {
  return useRows(singleChannels(), (rows) => rows.map((r) => String(r['Deal Channel'] ?? '')).filter(Boolean));
}

export function useSingleTrend(grain: Grain, range: DateRange, enabled = true, channels: readonly string[] = []) {
  const query = enabled ? singleTrend(grain, range, channels) : { connection: '', query: '' };
  const result = useRows(query, (rows) => rows);
  return useMemo(() => {
    if (!enabled) return { ...result, data: undefined, isLoading: false, error: undefined };
    const points = result.data?.map<SinglePoint>((r) => {
      const g = grainOfRow(r, grain);
      return { period: toPeriod(g, keyOf(g, r.$key), iso(r.Start), iso(r.End)), revenue: num(r.Revenue) };
    });
    return { ...result, data: points };
  }, [result, grain, enabled]);
}

export function useSingleTotals(range: DateRange, channels: readonly string[] = []) {
  return useRows(singleTotals(range, channels), (rows) => ({
    current: num(rows.find((r) => r.Period === 'Current')?.Revenue),
    previous: num(rows.find((r) => r.Period === 'Previous')?.Revenue),
  }));
}
