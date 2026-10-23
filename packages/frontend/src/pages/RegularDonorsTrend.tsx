import { useState } from 'react';

import { cn } from '@/lib/utils';

import { DonorsBarChart } from './DonorsBarChart';
import { DonorsLineChart } from './DonorsLineChart';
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

/** Development of regular donors: bars with YoY / MoM for 13 months, lines for longer ranges. */
export function RegularDonorsTrend() {
  const [range, setRange] = useState<TrendRange>('13m');
  const trend = useRegularDonorsTrend(range);

  return (
    <section aria-label="Regular donors development">
      <div className="flex flex-wrap items-start justify-between gap-300">
        <div>
          <h2 className="font-heading text-500 leading-500 font-semibold tracking-wide uppercase">
            Development of regular donors
          </h2>
          <p className="mt-100 text-300 leading-300 font-medium text-muted-foreground">
            {range === '13m'
              ? 'Active regular donors at the end of each of the last 13 months.'
              : 'Active regular donors at the end of each month.'}
          </p>
        </div>
        <RangeToggle value={range} onChange={setRange} />
      </div>

      <div className="relative mt-500 min-h-[400px]">
        {trend.status === 'loading' && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 flex flex-col items-center justify-center gap-300"
          >
            <span
              aria-hidden
              className="h-10 w-10 animate-spin rounded-full border-4 border-border border-t-primary"
            />
            <span className="text-300 leading-300 font-bold text-muted-foreground">
              Loading visual
            </span>
          </div>
        )}
        {trend.status === 'error' && (
          <p role="alert" className="text-300 font-bold text-primary">
            Could not load regular donors: {trend.message}
          </p>
        )}
        {trend.status === 'success' &&
          (range === '13m' ? (
            <DonorsBarChart points={trend.points} />
          ) : (
            <DonorsLineChart points={trend.points} range={range} />
          ))}
      </div>
    </section>
  );
}
