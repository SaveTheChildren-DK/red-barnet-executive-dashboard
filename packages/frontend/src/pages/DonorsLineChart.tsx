import { VegaVisual, useCssTheme } from '@microsoft/fabric-visuals';
import type { VisualizationSpec } from '@microsoft/fabric-visuals';
import type { DataTable } from '@microsoft/fabric-visuals-core';
import { useMemo } from 'react';

import { brandFonts } from '@/brand/tokens';
import baseSpec from '@/queries/donors/regular-donors-line.json';

import { formatNumber } from './format';
import type { MonthPoint, TrendRange } from './use-regular-donors-trend';

export type LineSeries = 'Regular Donors' | 'Active Agreements';

const axisByRange: Record<Exclude<TrendRange, '13m'>, { format: string; tickCount: number }> = {
  '2y': { format: '%b %Y', tickCount: 8 },
  '5y': { format: '%Y', tickCount: 5 },
  '10y': { format: '%Y', tickCount: 10 },
};

/** Monthly lines for the 2, 5 and 10 year views, one per selected series. */
export function DonorsLineChart({
  points,
  range,
  series,
}: {
  points: MonthPoint[];
  range: Exclude<TrendRange, '13m'>;
  series: readonly LineSeries[];
}) {
  const theme = useCssTheme();

  const data = useMemo<DataTable>(
    () => ({
      columns: [
        { name: 'month', displayName: 'Month' },
        { name: 'series', displayName: 'Series' },
        { name: 'count', displayName: 'Count' },
        { name: 'label', displayName: 'Value' },
      ],
      rows: series.flatMap((name) =>
        points
          .map((p) => [p.date, name, name === 'Regular Donors' ? p.value : p.agreements] as const)
          .filter(([, , v]) => Number.isFinite(v))
          .map(([date, s, v]) => [date, s, v, formatNumber(v)])
      ),
    }),
    [points, series]
  );

  const spec = useMemo(() => {
    const base = baseSpec as unknown as {
      encoding: {
        x: { axis: Record<string, unknown> };
        color: { legend: Record<string, unknown> | null };
      };
    };
    return {
      ...base,
      encoding: {
        ...base.encoding,
        x: { ...base.encoding.x, axis: { ...base.encoding.x.axis, ...axisByRange[range] } },
        // A single series needs no legend.
        color: { ...base.encoding.color, legend: series.length > 1 ? base.encoding.color.legend : null },
      },
    } as VisualizationSpec;
  }, [range, series.length]);

  return (
    <VegaVisual
      spec={spec}
      data={data}
      theme={theme}
      configVegaLite={{
        axis: { labelFont: brandFonts.data, labelFontWeight: 500 },
        legend: { labelFont: brandFonts.data, labelFontWeight: 500 },
      }}
      style={{ height: 400 }}
    />
  );
}
