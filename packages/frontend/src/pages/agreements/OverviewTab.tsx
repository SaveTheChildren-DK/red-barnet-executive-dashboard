import { useState } from 'react';

import { formatKroner, formatKronerPrecise, formatPercent } from '../format';
import { MeasureInfo } from '../MeasureInfo';
import { formatRange } from './periods';
import { PeriodBarChart } from './PeriodBarChart';
import { PeriodLineChart } from './PeriodLineChart';
import { kpiContext, type TabProps } from './shared';
import { DashboardCard, DeltaBadge, KpiCard, Legend, Segmented } from './ui';

const share = (part: number, whole: number) => (whole ? (part / whole) * 100 : 0);

const revenueMeasure = 'Revenue (Agreement Donations)';
const baseMeasure = 'Revenue Base (Agreement Donations)';
const newMeasure = 'Revenue New RG (Agreement Donations)';

type TotalView = 'total' | 'base' | 'new' | 'split';
const totalViewOptions: { value: TotalView; label: string }[] = [
  { value: 'total', label: 'Default' },
  { value: 'base', label: 'Base' },
  { value: 'new', label: 'New' },
  { value: 'split', label: 'Base + new' },
];

/** Agreement revenue split into the existing base and new regular donors. */
export function OverviewTab(props: TabProps) {
  const { trend, totals, selected, onSelect, kpiRange } = props;
  const [focused, setFocused] = useState<string | null>(null);
  const [totalView, setTotalView] = useState<TotalView>('total');
  const kpi = kpiContext(props, formatRange(kpiRange));
  const m = kpi.current;
  const points = trend.data ?? [];
  const periods = points.map((p) => p.period);

  return (
    <div className="space-y-500">
      <div className="grid gap-400 sm:grid-cols-3">
        <KpiCard
          id="kpi-revenue"
          label="Agreement revenue"
          value={m && formatKroner(m.revenue)}
          loading={kpi.loading}
          info={<MeasureInfo measures={[revenueMeasure]} />}
          detail={kpi.scopeLabel}
          delta={m && <DeltaBadge current={m.revenue} previous={kpi.previous?.revenue} label={kpi.compareLabel} />}
        />
        <KpiCard
          id="kpi-base"
          label="From the base"
          swatch="bg-chart-base"
          value={m && formatKroner(m.base)}
          loading={kpi.loading}
          info={<MeasureInfo measures={[baseMeasure]} />}
          detail={m && `${formatPercent(share(m.base, m.revenue))} of agreement revenue`}
          delta={m && <DeltaBadge current={m.base} previous={kpi.previous?.base} label={kpi.compareLabel} />}
        />
        <KpiCard
          id="kpi-new"
          label="From new donors"
          swatch="bg-chart-emphasis"
          value={m && formatKroner(m.newRevenue)}
          loading={kpi.loading}
          info={<MeasureInfo measures={[newMeasure]} />}
          detail={m && `${formatPercent(share(m.newRevenue, m.revenue))} of agreement revenue`}
          delta={
            m && <DeltaBadge current={m.newRevenue} previous={kpi.previous?.newRevenue} label={kpi.compareLabel} />
          }
        />
      </div>
      {totals.error && (
        <p role="alert" className="text-300 leading-300 font-bold text-primary">
          Could not load the totals: {totals.error}
        </p>
      )}

      <DashboardCard
        id="total-chart"
        title="Agreement revenue"
        subtitle="Total agreement revenue per period. Click a bar to filter the page."
        info={<MeasureInfo measures={totalView === 'total' ? [revenueMeasure] : [revenueMeasure, baseMeasure, newMeasure]} />}
        actions={
          <div className="flex flex-wrap items-center justify-end gap-300">
            {totalView === 'split' && (
              <Legend
                focused={focused}
                onFocus={setFocused}
                items={[
                  { key: 'new', label: 'New donors', swatch: 'bg-chart-emphasis' },
                  { key: 'base', label: 'Base', swatch: 'bg-chart-base' },
                ]}
              />
            )}
            <Segmented label="Revenue view" options={totalViewOptions} value={totalView} onChange={setTotalView} />
          </div>
        }
        loading={!trend.data && !trend.error}
        refreshing={trend.isLoading && !!trend.data}
        error={trend.error}
        minHeight={340}
      >
        <PeriodBarChart
          label="Agreement revenue per period."
          periods={periods}
          series={
            totalView === 'total'
              ? [{ key: 'total', label: 'Agreement revenue', fill: 'fill-chart-base', swatch: 'bg-chart-base', values: points.map((p) => p.revenue) }]
              : totalView === 'base'
                ? [{ key: 'base', label: 'Base', fill: 'fill-chart-base', swatch: 'bg-chart-base', values: points.map((p) => p.base) }]
                : totalView === 'new'
                  ? [{ key: 'new', label: 'New donors', fill: 'fill-chart-emphasis', swatch: 'bg-chart-emphasis', values: points.map((p) => p.newRevenue) }]
                  : [
                      { key: 'base', label: 'Base', fill: 'fill-chart-base', swatch: 'bg-chart-base', values: points.map((p) => p.base) },
                      { key: 'new', label: 'New donors', fill: 'fill-chart-emphasis', swatch: 'bg-chart-emphasis', values: points.map((p) => p.newRevenue) },
                    ]
          }
          focusedSeries={totalView === 'split' ? focused : null}
          selected={selected}
          onSelect={onSelect}
          formatValue={formatKronerPrecise}
          height={340}
        />
      </DashboardCard>

      <DashboardCard
        id="origin-chart"
        title="Agreement revenue by donor origin"
        subtitle="Base and new donors per period. Click a bar to filter the page; click a legend item to focus it."
        info={<MeasureInfo measures={[baseMeasure, newMeasure]} />}
        actions={
          <Legend
            focused={focused}
            onFocus={setFocused}
            items={[
              { key: 'new', label: 'New donors', swatch: 'bg-chart-emphasis' },
              { key: 'base', label: 'Base', swatch: 'bg-chart-base' },
            ]}
          />
        }
        loading={!trend.data && !trend.error}
        refreshing={trend.isLoading && !!trend.data}
        error={trend.error}
        minHeight={340}
      >
        <PeriodBarChart
          label="Agreement revenue per period, split into base and new donors."
          periods={periods}
          series={[
            {
              key: 'base',
              label: 'Base',
              fill: 'fill-chart-base',
              swatch: 'bg-chart-base',
              values: points.map((p) => p.base),
            },
            {
              key: 'new',
              label: 'New donors',
              fill: 'fill-chart-emphasis',
              swatch: 'bg-chart-emphasis',
              values: points.map((p) => p.newRevenue),
            },
          ]}
          focusedSeries={focused}
          selected={selected}
          onSelect={onSelect}
          formatValue={formatKronerPrecise}
          tooltipRows={(i) => [
            { label: 'Share from new', value: formatPercent(share(points[i].newRevenue, points[i].revenue)) },
          ]}
          height={340}
        />
      </DashboardCard>

      <DashboardCard
        id="new-share-chart"
        title="Share of revenue from new donors"
        subtitle="Grows through each year as new donors join, then resets in January when they become part of the base."
        info={
          <MeasureInfo
            measures={[newMeasure, revenueMeasure]}
            calculation="Revenue from new donors divided by all agreement revenue in each period."
          />
        }
        loading={!trend.data && !trend.error}
        refreshing={trend.isLoading && !!trend.data}
        error={trend.error}
        minHeight={240}
      >
        <PeriodLineChart
          label="Share of agreement revenue from new donors per period."
          periods={periods}
          values={points.map((p) => (p.revenue ? share(p.newRevenue, p.revenue) : null))}
          seriesLabel="Share from new donors"
          selected={selected}
          onSelect={onSelect}
          formatValue={formatPercent}
          formatAxis={(v) => formatPercent(v).replace(',0 %', ' %')}
          tooltipRows={(i) => [
            { label: 'New donors', value: formatKronerPrecise(points[i].newRevenue) },
            { label: 'Agreement revenue', value: formatKronerPrecise(points[i].revenue) },
          ]}
          height={240}
        />
      </DashboardCard>
    </div>
  );
}
