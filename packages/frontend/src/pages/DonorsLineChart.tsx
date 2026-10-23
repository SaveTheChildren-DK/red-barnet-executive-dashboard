import { VegaVisual, useCssTheme } from '@microsoft/fabric-visuals';
import type { VisualizationSpec } from '@microsoft/fabric-visuals';
import type { DataTable } from '@microsoft/fabric-visuals-core';
import { useMemo } from 'react';

import { brandFonts } from '@/brand/tokens';
import baseSpec from '@/queries/donors/regular-donors-line.json';

import type { MonthPoint, TrendRange } from './use-regular-donors-trend';

const axisByRange: Record<Exclude<TrendRange, '13m'>, { format: string; tickCount: number }> = {
  '2y': { format: '%b %Y', tickCount: 8 },
  '5y': { format: '%Y', tickCount: 5 },
  '10y': { format: '%Y', tickCount: 10 },
};

/** Monthly regular donors as a line, for the 2, 5 and 10 year views. */
export function DonorsLineChart({
  points,
  range,
}: {
  points: MonthPoint[];
  range: Exclude<TrendRange, '13m'>;
}) {
  const theme = useCssTheme();

  const data = useMemo<DataTable>(
    () => ({
      columns: [
        { name: 'month', displayName: 'Month' },
        { name: 'donors', displayName: 'Regular donors', format: '#,0' },
      ],
      rows: points.map((p) => [p.date, p.value]),
    }),
    [points]
  );

  const spec = useMemo(() => {
    const base = baseSpec as unknown as VisualizationSpec & {
      encoding: { x: { axis: Record<string, unknown> } };
    };
    return {
      ...base,
      encoding: {
        ...base.encoding,
        x: { ...base.encoding.x, axis: { ...base.encoding.x.axis, ...axisByRange[range] } },
      },
    } as VisualizationSpec;
  }, [range]);

  return (
    <VegaVisual
      spec={spec}
      data={data}
      theme={theme}
      configVegaLite={{ axis: { labelFont: brandFonts.data, labelFontWeight: 500, titleFont: brandFonts.data } }}
      style={{ height: 400 }}
    />
  );
}
