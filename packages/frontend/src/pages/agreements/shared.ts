import type { DateRange, Grain } from '@/queries';

import type { Measures, TrendPoint } from './use-agreement-data';

export interface TabProps {
  grain: Grain;
  range: DateRange;
  /** Date range of the KPI cards: year to date, compared with the same dates a year earlier. */
  kpiRange: DateRange;
  trend: { data: TrendPoint[] | undefined; isLoading: boolean; error: string | undefined };
  totals: {
    data: { current: Measures | undefined; previous: Measures | undefined } | undefined;
    isLoading: boolean;
    error: string | undefined;
  };
  /** The period picked in any chart; it filters the KPIs and cross-highlights the other visuals. */
  selected: string | null;
  onSelect: (key: string | null) => void;
}

export interface KpiContext {
  current: Measures | undefined;
  previous: Measures | undefined;
  /** "vs same dates last year" or "vs February 2026". */
  compareLabel: string;
  /** "1 Dec 2025 – 3 Dec 2026" or "March 2026". */
  scopeLabel: string;
  loading: boolean;
}

/** KPI values for the whole range, or for the selected period compared with the one before it. */
export function kpiContext(props: TabProps, rangeLabel: string): KpiContext {
  const points = props.trend.data;
  const index = props.selected && points ? points.findIndex((p) => p.period.key === props.selected) : -1;
  if (points && index >= 0) {
    const before = index > 0 ? points[index - 1] : undefined;
    return {
      current: points[index],
      previous: before,
      compareLabel: before ? `vs ${before.period.long}` : 'no earlier period in range',
      scopeLabel: points[index].period.long,
      loading: false,
    };
  }
  return {
    current: props.totals.data?.current,
    previous: props.totals.data?.previous,
    compareLabel: 'vs same dates last year',
    scopeLabel: rangeLabel,
    loading: !props.totals.data && !props.totals.error,
  };
}
