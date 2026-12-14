import { useState, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils';

import { Bracket } from '../DonorsBarChart';
import { formatPercent, formatShort } from '../format';
import { labelEvery, niceTicks, useWidth } from './chart-utils';
import type { Period } from './periods';
import { ChartTooltip, type TooltipRow } from './ui';

export interface BarSeries {
  key: string;
  label: string;
  /** SVG fill class, e.g. `fill-chart-base`. */
  fill: string;
  /** Background class for tooltip and legend swatches. */
  swatch: string;
  values: number[];
}

interface PeriodBarChartProps {
  /** Accessible summary of what the chart shows. */
  label: string;
  periods: Period[];
  /** Stacked from the bottom up. */
  series: BarSeries[];
  /** Cross-highlight from another visual: the part of each bar that matches it, drawn solid over a faded bar. */
  highlight?: Map<string, number> | null;
  highlightLabel?: string;
  selected: string | null;
  onSelect: (key: string | null) => void;
  focusedSeries?: string | null;
  formatValue: (value: number) => string;
  /** Extra tooltip lines for a period. */
  tooltipRows?: (index: number) => TooltipRow[];
  height?: number;
  /** Turns on comparison mode: click a period to compare it with the one before. Bar clicks no longer filter the page. */
  compareLabel?: 'MoM' | 'YoY' | null;
  /** Keeps room above the bars for the comparison bracket, so the Y axis doesn't move when comparing. */
  reserveCompareSpace?: boolean;
}

const marginLeft = 56;
const marginRight = 8;
const marginBottom = 44;
const bracketY = 24;
const pillHeight = 26;

function formatChange(current: number, previous: number, format: (v: number) => string) {
  const diff = current - previous;
  const pct = previous === 0 ? 0 : (Math.abs(diff) / previous) * 100;
  const sign = diff > 0 ? '+' : diff < 0 ? '−' : '';
  return { positive: diff >= 0, text: `${sign}${format(Math.abs(diff))} (${sign}${formatPercent(pct)})` };
}

/** Bars per period. Click a bar to cross-filter the page; hover for details. Numbers use Inter. */
export function PeriodBarChart({
  label,
  periods,
  series,
  highlight,
  highlightLabel = 'Selection',
  selected,
  onSelect,
  focusedSeries,
  formatValue,
  tooltipRows,
  height = 320,
  compareLabel = null,
  reserveCompareSpace = false,
}: PeriodBarChartProps) {
  const { ref, width } = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const [compareKey, setCompareKey] = useState<string | null>(null);
  const marginTop = compareLabel || reserveCompareSpace ? 72 : 24;

  const count = periods.length;
  const compareIndex = compareLabel ? periods.findIndex((p) => p.key === compareKey) : -1;
  const comparing = compareIndex >= 1;
  const picking = compareLabel !== null && !comparing;
  const totals = periods.map((_, i) => series.reduce((sum, s) => sum + Math.max(s.values[i] ?? 0, 0), 0));
  const ticks = niceTicks(Math.max(...totals, 1));
  const top = ticks[ticks.length - 1];
  const baseline = height - marginBottom;
  const plotWidth = Math.max(width - marginLeft - marginRight, 0);
  const pitch = count > 0 ? plotWidth / count : 0;
  const barWidth = pitch < 4 ? Math.max(pitch * 0.85, 1) : Math.min(pitch * 0.68, 56);
  const y = (v: number) => baseline - (v / top) * (baseline - marginTop);
  const cx = (i: number) => marginLeft + pitch * i + pitch / 2;
  const every = labelEvery(pitch, periods[0]?.label.length > 3 ? 44 : 32);
  const showValues = pitch >= 48;
  const hasPartial = periods.some((p) => p.partial);
  const interactive = count <= 120;

  const select = (i: number) => {
    if (compareLabel) {
      if (i >= 1) setCompareKey(periods[i].key === compareKey ? null : periods[i].key);
      return;
    }
    onSelect(periods[i].key === selected ? null : periods[i].key);
  };
  const inPair = (i: number) => comparing && (i === compareIndex || i === compareIndex - 1);
  const labelTop = (i: number) => y(totals[i]) - 22;
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(i);
    }
  };

  const hovered = hover !== null ? periods[hover] : undefined;

  return (
    <div ref={ref} className="relative w-full" onMouseLeave={() => setHover(null)}>
      {width > 0 && count > 0 && (
        <svg width={width} height={height} role="img" aria-label={label} className="font-data">
          <rect
            width={width}
            height={height}
            className="fill-transparent"
            onClick={() => selected && onSelect(null)}
          />
          {ticks.map((t) => (
            <g key={t} className="pointer-events-none">
              <line
                x1={marginLeft}
                x2={width - marginRight}
                y1={y(t)}
                y2={y(t)}
                className={t === 0 ? 'stroke-border' : 'stroke-border/60'}
                strokeWidth={1}
                strokeDasharray={t === 0 ? undefined : '2 4'}
              />
              <text
                x={marginLeft - 8}
                y={y(t)}
                textAnchor="end"
                dominantBaseline="central"
                className="fill-muted-foreground"
                fontSize={11}
                fontWeight={500}
              >
                {formatShort(t)}
              </text>
            </g>
          ))}

          {periods.map((p, i) => {
            const dimmed = compareLabel ? comparing && !inPair(i) : selected !== null && p.key !== selected;
            const crossValue = highlight?.get(p.key);
            const labelValue = highlight ? (crossValue ?? 0) : totals[i];
            let stackTop = baseline;
            const x = cx(i) - barWidth / 2;
            return (
              <g
                key={p.key}
                role={interactive ? 'button' : undefined}
                tabIndex={interactive ? 0 : undefined}
                aria-pressed={interactive ? p.key === selected : undefined}
                aria-label={interactive ? `${p.long}: ${formatValue(totals[i])}` : undefined}
                className="cursor-pointer outline-none focus-visible:[&>.hit]:stroke-ring"
                onClick={() => select(i)}
                onKeyDown={(e) => onKey(e, i)}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <rect
                  x={marginLeft + pitch * i}
                  y={marginTop - 16}
                  width={pitch}
                  height={baseline - marginTop + 16}
                  rx={4}
                  strokeWidth={1.5}
                  className={cn('hit', hover === i ? 'fill-hover' : 'fill-transparent')}
                />
                {series.map((s) => {
                  const v = Math.max(s.values[i] ?? 0, 0);
                  const h = baseline - y(v);
                  stackTop -= h;
                  const seriesDim = focusedSeries != null && focusedSeries !== s.key;
                  const faded = dimmed || seriesDim || highlight != null;
                  return (
                    <rect
                      key={s.key}
                      x={x}
                      y={stackTop}
                      width={barWidth}
                      height={Math.max(h, 0)}
                      rx={barWidth > 6 ? 2 : 0}
                      className={cn(s.fill, 'transition-opacity duration-200')}
                      opacity={(faded ? 0.28 : 1) * (p.partial ? 0.55 : 1)}
                    />
                  );
                })}
                {crossValue !== undefined && crossValue > 0 && (
                  <rect
                    x={x}
                    y={y(crossValue)}
                    width={barWidth}
                    height={baseline - y(crossValue)}
                    rx={barWidth > 6 ? 2 : 0}
                    className={cn(series[0]?.fill, 'transition-all duration-200')}
                    opacity={dimmed ? 0.35 : 1}
                  />
                )}
                {(showValues || p.key === selected) && labelValue > 0 && (
                  <text
                    x={cx(i)}
                    y={y(labelValue) - 6}
                    textAnchor="middle"
                    className={cn('pointer-events-none', dimmed ? 'fill-muted-foreground' : 'fill-foreground')}
                    fontSize={11}
                    fontWeight={p.key === selected ? 700 : 500}
                  >
                    {formatShort(labelValue)}
                  </text>
                )}
                {i % every === 0 && (
                  <text
                    x={cx(i)}
                    y={baseline + 16}
                    textAnchor="middle"
                    className={cn(
                      'pointer-events-none',
                      p.key === selected ? 'fill-foreground' : 'fill-muted-foreground'
                    )}
                    fontSize={11}
                    fontWeight={p.key === selected ? 700 : 500}
                  >
                    {p.label}
                  </text>
                )}
                {p.sub && (i === 0 || periods[i - 1].sub !== p.sub) && (
                  <text
                    x={i === 0 ? cx(i) - Math.min(barWidth / 2, 8) : cx(i)}
                    y={baseline + 33}
                    textAnchor={i === 0 ? 'start' : 'middle'}
                    className="pointer-events-none fill-muted-foreground"
                    fontSize={11}
                    fontWeight={600}
                  >
                    {p.sub}
                  </text>
                )}
              </g>
            );
          })}
          {comparing && (
            <Bracket
              label={compareLabel ?? ''}
              pill="end"
              delta={formatChange(totals[compareIndex], totals[compareIndex - 1], formatShort)}
              x1={cx(compareIndex - 1)}
              x2={cx(compareIndex)}
              y={bracketY}
              drop1={labelTop(compareIndex - 1)}
              drop2={labelTop(compareIndex)}
            />
          )}
          {picking && (
            <g role="status" aria-label="Select a period to compare" className="pointer-events-none">
              <rect
                x={width / 2 - 110}
                y={bracketY - pillHeight / 2}
                width={220}
                height={pillHeight}
                rx={pillHeight / 2}
                className="fill-rb-plum/10 stroke-rb-plum"
                strokeWidth={1}
                strokeDasharray="4 3"
              />
              <text
                x={width / 2}
                y={bracketY}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-rb-plum"
                fontSize={12}
                fontWeight={600}
              >
                {compareLabel === 'YoY' ? 'Select a year to compare' : 'Select a month to compare'}
              </text>
            </g>
          )}
        </svg>
      )}
      {hovered && hover !== null && (
        <ChartTooltip
          x={cx(hover)}
          y={8}
          containerWidth={width}
          title={hovered.long}
          note={
            [
              hovered.partial ? 'Incomplete period: the date range cuts it short.' : '',
              hovered.key === selected && !compareLabel
                ? 'Click again to clear the selection.'
                : compareLabel
                  ? hover >= 1
                    ? `Click to compare with the previous ${compareLabel === 'YoY' ? 'year' : 'month'}.`
                    : ''
                  : 'Click to filter the page to this period.',
            ]
              .filter(Boolean)
              .join(' ')
          }
          rows={[
            ...[...series].reverse().map((s) => ({
              label: s.label,
              value: formatValue(s.values[hover] ?? 0),
              swatch: s.swatch,
            })),
            ...(series.length > 1
              ? [{ label: 'Total', value: formatValue(totals[hover]), strong: true }]
              : []),
            ...(highlight
              ? [{ label: highlightLabel, value: formatValue(highlight.get(hovered.key) ?? 0), strong: true }]
              : []),
            ...(tooltipRows?.(hover) ?? []),
          ]}
        />
      )}
      {hasPartial && (
        <p className="mt-100 text-100 leading-100 font-medium text-muted-foreground">
          Lighter bars are incomplete periods cut short by the date range.
        </p>
      )}
    </div>
  );
}
