import { ArrowDownRight, ArrowUpRight, Info, X } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { LoadingVisual } from '../LoadingVisual';
import { formatPercent } from '../format';

/** Small info button with a hover/focus tooltip. */
export function InfoTip({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Info className="icon-size-200" />
      </button>
      <span
        id={id}
        role="tooltip"
        className="invisible absolute top-full left-1/2 z-30 mt-100 w-72 -translate-x-1/2 rounded-lg border border-border bg-popover px-300 py-200 text-200 leading-200 font-medium normal-case tracking-normal text-muted-foreground opacity-0 shadow-lg transition-opacity duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        {children}
      </span>
    </span>
  );
}

interface DashboardCardProps {
  id: string;
  title: string;
  /** Plain-language definition, shown in the info tooltip. */
  info?: ReactNode;
  /** One-line subtitle under the title. */
  subtitle?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  /** First load: nothing to show yet. */
  loading?: boolean;
  /** A newer query is running while older data is shown. */
  refreshing?: boolean;
  error?: string;
  minHeight?: number;
  className?: string;
  children?: ReactNode;
}

/** A visual's frame: title, definition, actions, and honest loading and error states. */
export function DashboardCard({
  id,
  title,
  info,
  subtitle,
  actions,
  footer,
  loading,
  refreshing,
  error,
  minHeight = 320,
  className,
  children,
}: DashboardCardProps) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      aria-busy={loading || refreshing || undefined}
      className={cn('relative flex min-w-0 flex-col rounded-2xl border border-border bg-card p-500', className)}
    >
      {refreshing && !loading && (
        <span aria-hidden className="absolute inset-x-500 top-0 h-0.5 overflow-hidden rounded-full">
          <span className="block h-full w-1/3 animate-[dashboard-progress_1.1s_ease-in-out_infinite] rounded-full bg-primary" />
        </span>
      )}
      <div className="flex flex-wrap items-start justify-between gap-300">
        <div className="min-w-0">
          <div className="flex items-center gap-100">
            <h3
              id={`${id}-title`}
              className="font-heading text-400 leading-400 font-semibold tracking-wide uppercase"
            >
              {title}
            </h3>
            {info && (
              <InfoTip id={`${id}-info`} label={`About ${title}`}>
                {info}
              </InfoTip>
            )}
          </div>
          {subtitle && (
            <p className="mt-100 text-300 leading-300 font-medium text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-200">{actions}</div>}
      </div>
      <div className="relative mt-400 flex-1" style={{ minHeight }}>
        {error ? (
          <p role="alert" className="text-300 leading-300 font-bold text-primary">
            Could not load this visual: {error}
          </p>
        ) : loading ? (
          <LoadingVisual />
        ) : (
          children
        )}
      </div>
      {footer && !error && !loading && (
        <div className="mt-300 text-200 leading-200 font-medium text-muted-foreground">{footer}</div>
      )}
    </section>
  );
}

/** Change against a comparison value, as an arrow badge with a percentage. */
export function DeltaBadge({
  current,
  previous,
  label,
  absolute,
}: {
  current: number;
  previous: number | undefined;
  label: string;
  /** Show the difference in points (for percentages) instead of a relative change. */
  absolute?: (diff: number) => string;
}) {
  if (previous === undefined || !Number.isFinite(previous) || (previous === 0 && !absolute)) {
    return <span className="text-200 leading-200 font-medium text-muted-foreground">No comparison</span>;
  }
  const diff = current - previous;
  const up = diff >= 0;
  const text = absolute
    ? absolute(Math.abs(diff))
    : formatPercent(Math.abs((diff / Math.abs(previous)) * 100));
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="flex flex-wrap items-center gap-100 text-200 leading-200 font-medium text-muted-foreground">
      <span
        className={cn(
          'inline-flex items-center gap-100-nudge rounded-full px-200 py-100-nudge font-data font-semibold',
          up ? 'bg-chart-positive/15 text-foreground' : 'bg-chart-emphasis/15 text-foreground'
        )}
      >
        <Arrow aria-hidden className={cn('icon-size-200', up ? 'text-chart-positive' : 'text-chart-emphasis')} />
        <span className="sr-only">{up ? 'Up' : 'Down'}</span>
        {up ? '+' : '−'}
        {text}
      </span>
      {label}
    </span>
  );
}

interface KpiCardProps {
  id: string;
  label: string;
  value: string | undefined;
  /** Secondary line under the value, e.g. a share of the total. */
  detail?: ReactNode;
  delta?: ReactNode;
  info: ReactNode;
  /** Colour key that ties the KPI to its series in the charts. */
  swatch?: string;
  loading?: boolean;
}

/** Headline number with a definition, a comparison and an optional series colour key. */
export function KpiCard({ id, label, value, detail, delta, info, swatch, loading }: KpiCardProps) {
  return (
    <section
      aria-labelledby={`${id}-label`}
      className="flex min-w-0 flex-col gap-200 rounded-2xl border border-border bg-card p-500"
    >
      <div className="flex items-center gap-100">
        {swatch && <span aria-hidden className={cn('h-2.5 w-2.5 shrink-0 rounded-sm', swatch)} />}
        <h3 id={`${id}-label`} className="truncate text-300 leading-300 font-bold text-muted-foreground">
          {label}
        </h3>
        <InfoTip id={`${id}-info`} label={`About ${label}`}>
          {info}
        </InfoTip>
      </div>
      {loading || value === undefined ? (
        <span aria-label="Loading" className="h-9 w-2/3 animate-pulse rounded-md bg-muted" />
      ) : (
        <p className="font-data text-hero-700 leading-hero-700 font-semibold tracking-tight">{value}</p>
      )}
      {detail && !loading && <div className="text-200 leading-200 font-medium text-muted-foreground">{detail}</div>}
      {delta && !loading && <div className="mt-auto pt-100">{delta}</div>}
    </section>
  );
}

export interface LegendItem {
  key: string;
  label: string;
  swatch: string;
  shape?: 'square' | 'line' | 'dashed';
}

/** Chart legend; clicking an item focuses that series, clicking it again clears the focus. */
export function Legend({
  items,
  focused,
  onFocus,
}: {
  items: LegendItem[];
  focused?: string | null;
  onFocus?: (key: string | null) => void;
}) {
  return (
    <ul className="flex flex-wrap items-center gap-x-400 gap-y-100 font-data text-200 leading-200 font-medium">
      {items.map((item) => {
        const dim = focused != null && focused !== item.key;
        const swatch =
          item.shape === 'line' ? (
            <span aria-hidden className={cn('h-0.5 w-4 rounded-full', item.swatch)} />
          ) : item.shape === 'dashed' ? (
            <span aria-hidden className={cn('w-4 border-t-2 border-dashed', item.swatch)} />
          ) : (
            <span aria-hidden className={cn('h-2.5 w-2.5 rounded-sm', item.swatch)} />
          );
        return (
          <li key={item.key}>
            {onFocus ? (
              <button
                type="button"
                aria-pressed={focused === item.key}
                onClick={() => onFocus(focused === item.key ? null : item.key)}
                className={cn(
                  'flex items-center gap-100 rounded-md px-100 py-100-nudge text-muted-foreground transition-opacity hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring',
                  dim && 'opacity-40'
                )}
              >
                {swatch}
                {item.label}
              </button>
            ) : (
              <span className="flex items-center gap-100 text-muted-foreground">
                {swatch}
                {item.label}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Pill showing the active cross-filter with a clear button. */
export function SelectionChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-100 rounded-full border border-chart-emphasis/40 bg-chart-emphasis/10 py-100-nudge pr-100-nudge pl-300 text-200 leading-200 font-bold text-foreground">
      {label}
      <button
        type="button"
        aria-label={`Clear selection: ${label}`}
        onClick={onClear}
        className="flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground hover:bg-chart-emphasis/20 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X className="icon-size-200" />
      </button>
    </span>
  );
}

export interface TooltipRow {
  label: string;
  value: string;
  swatch?: string;
  strong?: boolean;
}

/** Floating chart tooltip, positioned in the chart container's coordinates. */
export function ChartTooltip({
  x,
  y,
  containerWidth,
  title,
  rows,
  note,
}: {
  x: number;
  y: number;
  containerWidth: number;
  title: string;
  rows: TooltipRow[];
  note?: string;
}) {
  const width = 260;
  const left = Math.min(Math.max(x - width / 2, 0), Math.max(containerWidth - width, 0));
  return (
    <div
      role="presentation"
      className="pointer-events-none absolute z-20 rounded-lg border border-border bg-popover px-300 py-200 shadow-lg"
      style={{ left, top: Math.max(y, 0), width }}
    >
      <p className="text-200 leading-200 font-bold text-foreground">{title}</p>
      <dl className="mt-100 space-y-100-nudge font-data text-200 leading-200">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-300">
            <dt className="flex items-center gap-100 whitespace-nowrap text-muted-foreground">
              {row.swatch && <span aria-hidden className={cn('h-2 w-2 shrink-0 rounded-sm', row.swatch)} />}
              {row.label}
            </dt>
            <dd className={cn('whitespace-nowrap text-foreground', row.strong ? 'font-bold' : 'font-medium')}>{row.value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-100 text-100 leading-100 font-medium text-muted-foreground">{note}</p>}
    </div>
  );
}

/** Segmented control for picking one option, styled like the section navigation. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg border border-border bg-muted p-100">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'rounded-md px-300 py-100 text-300 leading-300 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            value === o.value
              ? 'bg-card font-black text-foreground shadow-sm'
              : 'font-bold text-muted-foreground hover:text-foreground'
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
