import { useSemanticModelQuery } from '@/hooks/use-semantic-model-query';
import { regularDonorsTrend } from '@/queries';

export interface MonthPoint {
  /** First day of the month, ISO `YYYY-MM-DD`. */
  date: string;
  year: number;
  month: number;
  /** Regular Donors */
  value: number;
  /** Active Agreements */
  agreements: number;
}

export type TrendRange = '13m' | '2y' | '5y' | '10y';

export const trendRanges: readonly { id: TrendRange; label: string; monthsBack: number }[] = [
  { id: '13m', label: '1 year', monthsBack: 12 },
  { id: '2y', label: '2 years', monthsBack: 23 },
  { id: '5y', label: '5 years', monthsBack: 59 },
  { id: '10y', label: '10 years', monthsBack: 119 },
];

export type TrendState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; points: MonthPoint[] };

/** Monthly "Regular Donors" for the selected range, oldest first. */
export function useRegularDonorsTrend(range: TrendRange): TrendState {
  const monthsBack = trendRanges.find((r) => r.id === range)?.monthsBack ?? 12;
  const { data, isLoading, error } = useSemanticModelQuery(regularDonorsTrend(monthsBack));

  if (error) return { status: 'error', message: error.message };
  if (data?.status === 'error') {
    return { status: 'error', message: data.error.message ?? 'The query failed.' };
  }
  if (isLoading || !data) return { status: 'loading' };

  const names = data.table.columns.map((c) => c.name);
  const yearIdx = names.findIndex((n) => n.endsWith('[Year]'));
  const monthIdx = names.findIndex((n) => n.endsWith('[Month]'));
  const valueIdx = names.findIndex((n) => n.includes('Regular Donors'));
  const agreementsIdx = names.findIndex((n) => n.includes('Active Agreements'));
  if (yearIdx < 0 || monthIdx < 0 || valueIdx < 0 || agreementsIdx < 0) {
    return { status: 'error', message: 'The model returned an unexpected set of columns.' };
  }

  const points = data.table.rows
    .map((row) => {
      const year = Number(row[yearIdx]);
      const month = Number(row[monthIdx]);
      return {
        date: `${year}-${String(month).padStart(2, '0')}-01`,
        year,
        month,
        value: Number(row[valueIdx]),
        agreements: Number(row[agreementsIdx]),
      };
    })
    .filter((p) => Number.isFinite(p.value))
    .sort((a, b) => a.date.localeCompare(b.date));

  return { status: 'success', points };
}
