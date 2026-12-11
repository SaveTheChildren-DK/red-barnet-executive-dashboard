import { CalendarRange, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';

import type { DateRange, Grain } from '@/queries';

import { formatRange, grainLabels } from './periods';
import { Segmented } from './ui';

interface DateSlicer {
  /** True when the user picked the dates; false while the grain's default range applies. */
  isCustom: boolean;
  onRangeChange: (range: DateRange | null) => void;
  min: string;
  max: string;
}

interface FilterBarProps {
  /** Grains offered as view-by buttons. */
  grains: readonly Grain[];
  grain: Grain;
  onGrainChange: (grain: Grain) => void;
  range: DateRange;
  /** Prefix for the date input ids. */
  idPrefix: string;
  /** Omit to hide the from/to date slicer and always use the grain's default range. */
  dates?: DateSlicer;
  /** Extra filter controls, shown after the date slicer. */
  children?: ReactNode;
}

export const inputClass =
  'h-9 rounded-lg border border-input bg-card px-200 font-data text-300 leading-300 font-medium text-foreground transition-colors hover:border-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring [color-scheme:light] dark:[color-scheme:dark]';

/** View-by buttons and an optional from/to date slicer. */
export function FilterBar({ grains, grain, onGrainChange, range, idPrefix, dates, children }: FilterBarProps) {
  const grainOptions = grains.map((g) => ({ value: g, label: grainLabels[g] }));

  return (
    <div role="group" aria-label="Filters" className="flex flex-wrap items-center gap-x-500 gap-y-300">
      <div className="flex items-center gap-200">
        <span className="text-300 leading-300 font-bold text-muted-foreground">View by</span>
        <Segmented label="View by" options={grainOptions} value={grain} onChange={onGrainChange} />
      </div>

      {dates && <DateInputs range={range} grain={grain} idPrefix={idPrefix} {...dates} />}
      {children}
      <span className="sr-only" aria-live="polite">
        Showing {formatRange(range)} by {grainLabels[grain].toLowerCase()}.
      </span>
    </div>
  );
}

function DateInputs({
  range,
  grain,
  idPrefix,
  isCustom,
  onRangeChange,
  min,
  max,
}: DateSlicer & { range: DateRange; grain: Grain; idPrefix: string }) {
  const setFrom = (from: string) => {
    if (!from) return;
    onRangeChange({ from, to: from > range.to ? from : range.to });
  };
  const setTo = (to: string) => {
    if (!to) return;
    onRangeChange({ from: to < range.from ? to : range.from, to });
  };

  return (
    <div className="flex flex-wrap items-center gap-200">
      <CalendarRange aria-hidden className="icon-size-300 text-muted-foreground" />
      <label className="sr-only" htmlFor={`${idPrefix}-from`}>
        From date
      </label>
      <input
        id={`${idPrefix}-from`}
        type="date"
        value={range.from}
        min={min}
        max={max}
        onChange={(e) => setFrom(e.target.value)}
        className={inputClass}
      />
      <span aria-hidden className="text-300 text-muted-foreground">
        –
      </span>
      <label className="sr-only" htmlFor={`${idPrefix}-to`}>
        To date
      </label>
      <input
        id={`${idPrefix}-to`}
        type="date"
        value={range.to}
        min={min}
        max={max}
        onChange={(e) => setTo(e.target.value)}
        className={inputClass}
      />
      {isCustom ? (
        <button
          type="button"
          onClick={() => onRangeChange(null)}
          className="flex h-9 items-center gap-100 rounded-lg px-300 text-300 leading-300 font-bold text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <RotateCcw aria-hidden className="icon-size-200" />
          Reset dates
        </button>
      ) : (
        <span className="text-200 leading-200 font-medium text-muted-foreground">
          Default for {grainLabels[grain].toLowerCase()} view · pick dates to change
        </span>
      )}
    </div>
  );
}
