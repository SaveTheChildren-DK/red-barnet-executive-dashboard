import { Info, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState, type KeyboardEvent } from 'react';

import { useSessionState } from '@/hooks/use-session-state';
import type { DateRange, Grain } from '@/queries';
import { cn } from '@/lib/utils';

import { FilterBar, inputClass } from '../agreements/FilterBar';
import { PagePopover, iconButtonClass } from './PagePopover';
import { PeriodBarChart } from '../agreements/PeriodBarChart';
import { PeriodLineChart } from '../agreements/PeriodLineChart';
import { defaultRange, estimatePeriods, formatRange, grainLabels, maxPeriods, ytdRange } from '../agreements/periods';
import { DashboardCard, DeltaBadge, KpiCard, SelectionChip } from '../agreements/ui';
import { formatKroner, formatKronerPrecise, formatPercent, formatShort } from '../format';
import { DashboardSkeleton } from '../LoadingVisual';
import { MeasureInfo } from '../MeasureInfo';
import { useSingleBounds, useSingleChannels, useSingleTotals, useSingleTrend, type SingleBounds } from './use-single-data';

const grains: readonly Grain[] = ['year', 'month', 'week', 'day'];

const revenue = ['Revenue (Single Donations)'];
const revenueInfo = <MeasureInfo measures={revenue} />;

const allChannels = '__all__';

/** Dropdown that limits the page to one deal channel. */
function ChannelSelect({ value, onChange }: { value: string | null; onChange: (channel: string | null) => void }) {
  const channels = useSingleChannels();
  const options = channels.data ?? (value ? [value] : []);
  return (
    <div className="flex flex-col gap-200">
      <label htmlFor="single-channel" className="text-300 leading-300 font-bold text-muted-foreground">
        Deal channel
      </label>
      <select
        id="single-channel"
        value={value ?? allChannels}
        onChange={(e) => onChange(e.target.value === allChannels ? null : e.target.value)}
        disabled={!channels.data && !channels.error}
        className={cn(inputClass, 'w-full pr-200')}
      >
        <option value={allChannels}>All channels</option>
        {options.map((channel) => (
          <option key={channel} value={channel}>
            {channel}
          </option>
        ))}
      </select>
      {channels.error && (
        <span role="alert" className="text-200 leading-200 font-bold text-primary">
          Could not load the channels.
        </span>
      )}
    </div>
  );
}

const fundFilters = [
  { code: '121001', name: 'Privat frie midler' },
  { code: '121013', name: 'No Fund Description' },
  { code: '121021', name: 'One-off støtter private bidrag FM' },
];

/** Explains the default filters that every number on the page is limited to. */
function DefaultFilterInfo() {
  return (
    <div>
      <h3 className="font-heading text-300 leading-300 font-semibold tracking-wide uppercase">
        Default filters on this page
      </h3>
      <p className="mt-200 text-300 leading-300 text-muted-foreground">
        All numbers and charts on this page only include single donations given to these funds. Gifts to other funds are
        left out, so totals here are lower than the total for all single donations. Reset filters returns to this view.
      </p>
      <ul className="mt-300 flex flex-wrap gap-200">
        {fundFilters.map((fund) => (
          <li
            key={fund.code}
            className="inline-flex items-center gap-200 rounded-full border border-border bg-muted px-300 py-100 font-data text-200 leading-200"
          >
            <span className="font-bold text-foreground">{fund.code}</span>
            <span className="text-muted-foreground">{fund.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface PageFilters {
  grain: Grain;
  custom: DateRange | null;
  channel: string | null;
}

const defaultFilters: PageFilters = { grain: 'month', custom: null, channel: null };

/** Single donations dashboard: revenue over time with view-by buttons and a date slicer. */
export function SingleDonationsDashboard() {
  const bounds = useSingleBounds();

  if (bounds.error) {
    return (
      <p role="alert" className="rounded-2xl border border-border bg-card p-500 text-300 font-bold text-primary">
        Could not load the single donation data: {bounds.error}
      </p>
    );
  }
  if (!bounds.data) return <DashboardSkeleton />;
  return <Dashboard bounds={bounds.data} />;
}

function Dashboard({ bounds }: { bounds: SingleBounds }) {
  const [filters, setFilters, resetFilters] = useSessionState<PageFilters>('rbd.single-donations.filters', defaultFilters);
  const { grain, custom, channel } = filters;
  const setGrain = (g: Grain) => setFilters((f) => ({ ...f, grain: g }));
  const setCustom = (r: DateRange | null) => setFilters((f) => ({ ...f, custom: r }));
  const setChannel = (c: string | null) => setFilters((f) => ({ ...f, channel: c }));
  const [selected, setSelected] = useState<string | null>(null);
  const isDefault = grain === defaultFilters.grain && custom === null && channel === null;
  const reset = () => {
    resetFilters();
    setSelected(null);
  };

  const range = custom ?? defaultRange(grain, bounds.today);
  // KPI cards show year to date unless the user picks their own dates.
  const kpiRange = custom ?? ytdRange(bounds.today);
  const filterKey = `${grain}|${range.from}|${range.to}|${channel}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setSelected(null);
  }

  const tooMany = estimatePeriods(grain, range) > maxPeriods;
  const trend = useSingleTrend(grain, range, !tooMany, channel);
  const totals = useSingleTotals(kpiRange, channel);

  const points = useMemo(() => trend.data ?? [], [trend.data]);
  const periods = points.map((p) => p.period);
  const index = selected ? points.findIndex((p) => p.period.key === selected) : -1;
  const selectedPoint = index >= 0 ? points[index] : undefined;
  const before = index > 0 ? points[index - 1] : undefined;

  const rangeTotal = points.reduce((sum, p) => sum + p.revenue, 0);
  const full = points.filter((p) => !p.period.partial);
  const average = full.length ? full.reduce((sum, p) => sum + p.revenue, 0) / full.length : undefined;
  const best = full.reduce<(typeof points)[number] | undefined>((b, p) => (!b || p.revenue > b.revenue ? p : b), undefined);
  const cumulative = useMemo(() => {
    const totalsSoFar: number[] = [];
    points.forEach((p, i) => totalsSoFar.push((i ? totalsSoFar[i - 1] : 0) + p.revenue));
    return totalsSoFar;
  }, [points]);

  const grainName = grainLabels[grain].toLowerCase();
  const trendLoading = !trend.data && !trend.error;
  const kpiLoading = selectedPoint ? false : !totals.data && !totals.error;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && selected) setSelected(null);
  };

  return (
    <div onKeyDown={onKeyDown} className="mt-500 space-y-500">
      <div className="space-y-300">
        <FilterBar
          grains={grains}
          grain={grain}
          onGrainChange={setGrain}
          range={range}
          idPrefix="single"
          dates={{ isCustom: custom !== null, onRangeChange: setCustom, min: bounds.first, max: bounds.today }}
        >
          <div role="toolbar" aria-label="Page filters" className="flex items-center gap-200 lg:ml-auto">
            <PagePopover label="Filter this page" icon={SlidersHorizontal} badge={channel ? 1 : 0}>
              <h3 className="font-heading text-300 leading-300 font-semibold tracking-wide uppercase">Filters</h3>
              <div className="mt-300">
                <ChannelSelect value={channel} onChange={setChannel} />
              </div>
            </PagePopover>
            <button
              type="button"
              aria-label="Reset filters to the default view"
              title="Reset filters to the default view"
              onClick={reset}
              disabled={isDefault && !selected}
              className={iconButtonClass}
            >
              <RotateCcw aria-hidden className="icon-size-300" />
            </button>
            <PagePopover label="About the default filters" icon={Info} widthClass="w-96">
              <DefaultFilterInfo />
            </PagePopover>
          </div>
        </FilterBar>
        <p className="text-300 leading-300 font-medium text-muted-foreground">
          Showing <strong className="font-bold text-foreground">{formatRange(range)}</strong> by {grainName}
          {channel && (
            <>
              {' '}
              · deal channel <strong className="font-bold text-foreground">{channel}</strong>
            </>
          )}
        </p>
      </div>

      {selectedPoint && (
        <div className="flex min-h-7 flex-wrap items-center gap-200 text-300 leading-300 font-medium text-muted-foreground">
          <span className="font-bold">Filtered to</span>
          <SelectionChip label={selectedPoint.period.long} onClear={() => setSelected(null)} />
        </div>
      )}

      {tooMany ? (
        <p role="alert" className="rounded-2xl border border-border bg-card p-500 text-300 leading-300 font-bold">
          This range has more than {maxPeriods} {grainName}s. Pick a shorter date range or a coarser view.
        </p>
      ) : (
        <>
          <div className="grid gap-400 sm:grid-cols-3">
            <KpiCard
              id="kpi-single-revenue"
              label="Single donation revenue"
              swatch="bg-chart-base"
              value={selectedPoint ? formatKroner(selectedPoint.revenue) : totals.data && formatKroner(totals.data.current)}
              loading={kpiLoading}
              info={revenueInfo}
              detail={selectedPoint ? selectedPoint.period.long : formatRange(kpiRange)}
              delta={
                selectedPoint ? (
                  <DeltaBadge
                    current={selectedPoint.revenue}
                    previous={before?.revenue}
                    label={before ? `vs ${before.period.long}` : 'no earlier period in range'}
                  />
                ) : (
                  totals.data && (
                    <DeltaBadge
                      current={totals.data.current}
                      previous={totals.data.previous}
                      label="vs same dates last year"
                    />
                  )
                )
              }
            />
            <KpiCard
              id="kpi-single-average"
              label={`Average per ${grainName}`}
              value={average === undefined ? (trendLoading ? undefined : '–') : formatKroner(average)}
              loading={trendLoading}
              info={
                <MeasureInfo
                  measures={revenue}
                  calculation={`Revenue in the range divided by the number of complete ${grainName}s. Incomplete ${grainName}s at the edges of the range are left out.`}
                />
              }
              detail={`Across ${full.length} complete ${grainName}${full.length === 1 ? '' : 's'}`}
              delta={
                selectedPoint &&
                average !== undefined && (
                  <DeltaBadge current={selectedPoint.revenue} previous={average} label={`${selectedPoint.period.long} vs average`} />
                )
              }
            />
            <KpiCard
              id="kpi-single-best"
              label={`Best ${grainName}`}
              value={best ? formatKroner(best.revenue) : trendLoading ? undefined : '–'}
              loading={trendLoading}
              info={
                <MeasureInfo
                  measures={revenue}
                  calculation={`The complete ${grainName} with the most revenue in the range. Click it to filter the page to it.`}
                />
              }
              detail={
                best && (
                  <button
                    type="button"
                    onClick={() => setSelected(best.period.key)}
                    className="rounded font-bold text-foreground underline decoration-border underline-offset-2 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {best.period.long}
                  </button>
                )
              }
            />
          </div>
          {totals.error && (
            <p role="alert" className="text-300 leading-300 font-bold text-primary">
              Could not load the totals: {totals.error}
            </p>
          )}

          <DashboardCard
            id="single-revenue-chart"
            title="Single donation revenue"
            subtitle={`Revenue per ${grainName} for funds 121001, 121013 and 121021. Click a bar to filter the page; press Esc to clear.`}
            info={revenueInfo}
            loading={trendLoading}
            refreshing={trend.isLoading && !!trend.data}
            error={trend.error}
            minHeight={340}
          >
            <PeriodBarChart
              label={`Single donation revenue per ${grainName}.`}
              periods={periods}
              series={[
                {
                  key: 'revenue',
                  label: 'Single donations',
                  fill: 'fill-chart-base',
                  swatch: 'bg-chart-base',
                  values: points.map((p) => p.revenue),
                },
              ]}
              selected={selected}
              onSelect={setSelected}
              formatValue={formatKronerPrecise}
              tooltipRows={(i) => [
                { label: 'Share of range', value: formatPercent(rangeTotal ? (points[i].revenue / rangeTotal) * 100 : 0) },
              ]}
              height={340}
            />
          </DashboardCard>

          <DashboardCard
            id="single-cumulative-chart"
            title="Cumulative single donation revenue"
            subtitle="Running total through the date range, to show how the year builds up."
            info={
              <MeasureInfo
                measures={revenue}
                calculation="Each point adds that period’s revenue to all earlier periods in the range."
              />
            }
            loading={trendLoading}
            refreshing={trend.isLoading && !!trend.data}
            error={trend.error}
            minHeight={240}
          >
            <PeriodLineChart
              label={`Cumulative single donation revenue per ${grainName}.`}
              periods={periods}
              values={cumulative}
              seriesLabel="Running total"
              selected={selected}
              onSelect={setSelected}
              formatValue={formatKronerPrecise}
              formatAxis={formatShort}
              tooltipRows={(i) => [{ label: `This ${grainName}`, value: formatKronerPrecise(points[i].revenue) }]}
              height={240}
            />
          </DashboardCard>
        </>
      )}
    </div>
  );
}
