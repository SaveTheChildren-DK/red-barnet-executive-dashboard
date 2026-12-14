import { Info } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import { type Comparison, ComparisonToggle, DonorsBarChart } from './DonorsBarChart';
import { DonorsLineChart, type LineSeries } from './DonorsLineChart';
import { FilterActions } from './FilterActions';
import { LoadingVisual } from './LoadingVisual';
import { trendRanges, useRegularDonorsTrend, type TrendRange } from './use-regular-donors-trend';

function RangeToggle({
  value,
  onChange,
}: {
  value: TrendRange;
  onChange: (range: TrendRange) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Time range"
      className="inline-flex rounded-lg border border-border bg-muted p-100"
    >
      {trendRanges.map((r) => (
        <button
          key={r.id}
          type="button"
          role="radio"
          aria-checked={value === r.id}
          onClick={() => onChange(r.id)}
          className={cn(
            'rounded-md px-300 py-100 text-300 leading-300 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            value === r.id
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}

const seriesOptions: readonly { id: LineSeries; color: string }[] = [
  { id: 'Regular Donors', color: 'bg-rb-red' },
  { id: 'Active Agreements', color: 'bg-rb-teal' },
];

/** Switch lines on and off; at least one stays selected. */
function SeriesToggle({
  value,
  onChange,
}: {
  value: readonly LineSeries[];
  onChange: (series: readonly LineSeries[]) => void;
}) {
  return (
    <div role="group" aria-label="Lines" className="inline-flex gap-200">
      {seriesOptions.map((s) => {
        const on = value.includes(s.id);
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={on}
            onClick={() => {
              if (on && value.length === 1) return;
              onChange(on ? value.filter((v) => v !== s.id) : [...value, s.id]);
            }}
            className={cn(
              'inline-flex items-center gap-200 rounded-lg border px-300 py-100 text-300 leading-300 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              on
                ? 'border-foreground bg-card text-foreground'
                : 'border-border text-muted-foreground hover:text-foreground'
            )}
          >
            <span aria-hidden className={cn('h-3 w-3 rounded-full', on ? s.color : 'bg-border')} />
            {s.id}
          </button>
        );
      })}
    </div>
  );
}
/** Development of regular donors: bars with YoY / MoM for 13 months, lines for longer ranges. */
export function RegularDonorsTrend() {
  const [range, setRange] = useState<TrendRange>('13m');
  const [series, setSeries] = useState<readonly LineSeries[]>(['Regular Donors']);
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const trend = useRegularDonorsTrend(range);

  const description =
    range === '13m'
      ? 'Active regular donors at the end of each month over the past year.'
      : 'Active regular donors at the end of each month.';
  const defaultSeries: readonly LineSeries[] = ['Regular Donors'];
  const canReset = range !== '13m' || comparison !== null || series.join() !== defaultSeries.join();
  const reset = () => {
    setRange('13m');
    setSeries(defaultSeries);
    setComparison(null);
  };

  return (
    <>
    <div className="mb-400 flex">
      <FilterActions
        canReset={canReset}
        onReset={reset}
        defaultInfo={
          <p>
            All regular donors, with no fund or other filters. The chart starts on the past 13 months with no
            comparison. Reset filters returns to this view.
          </p>
        }
      />
    </div>
    <section aria-label="Regular donors development">
      <div className="flex items-start justify-between gap-300">
        <div className="@container min-w-0 flex-1">
          <div className="flex items-center gap-200">
            <h2 className="font-heading text-500 leading-500 font-semibold tracking-wide uppercase">
              Development of regular donors
            </h2>
            <div className="group relative @lg:hidden">

              <button
                type="button"
                aria-label="About development of regular donors"
                aria-describedby="regular-donors-description"
                className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Info className="icon-size-300" />
              </button>
              <div
                id="regular-donors-description"
                role="tooltip"
                className="invisible absolute top-1/2 left-full z-20 ml-200 w-72 -translate-y-1/2 rounded-lg border border-border bg-card px-300 py-200 text-300 leading-300 font-medium text-muted-foreground opacity-0 shadow-lg transition-all duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
              >
                {description}
              </div>
            </div>
          </div>
          <p className="mt-100 hidden text-300 leading-300 font-medium text-muted-foreground @lg:block">
            {description}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-300">
          {range === '13m' && trend.status === 'success' && (
            <ComparisonToggle points={trend.points} value={comparison} onChange={setComparison} />
          )}
          {range !== '13m' && <SeriesToggle value={series} onChange={setSeries} />}
          <RangeToggle value={range} onChange={setRange} />
        </div>
      </div>

      <div className="relative mt-200 min-h-[400px]">
        {trend.status === 'loading' && <LoadingVisual />}
        {trend.status === 'error' && (
          <p role="alert" className="text-300 font-bold text-primary">
            Could not load regular donors: {trend.message}
          </p>
        )}
        {trend.status === 'success' &&
          (range === '13m' ? (
            <DonorsBarChart points={trend.points} selected={comparison} />
          ) : (
            <DonorsLineChart points={trend.points} range={range} series={series} />
          ))}
      </div>
    </section>
    </>
  );
}
