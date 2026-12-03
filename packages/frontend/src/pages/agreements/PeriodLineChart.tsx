import { useState, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils';

import { labelEvery, niceTicks, useWidth } from './chart-utils';
import type { Period } from './periods';
import { ChartTooltip, type TooltipRow } from './ui';

interface PeriodLineChartProps {
  label: string;
  periods: Period[];
  values: (number | null)[];
  seriesLabel: string;
  selected: string | null;
  onSelect: (key: string | null) => void;
  formatValue: (value: number) => string;
  formatAxis: (value: number) => string;
  tooltipRows?: (index: number) => TooltipRow[];
  height?: number;
}

const marginLeft = 56;
const marginRight = 16;
const marginTop = 24;
const marginBottom = 44;

/** A line per period for rates and averages. Click a point to cross-filter the page. */
export function PeriodLineChart({
  label,
  periods,
  values,
  seriesLabel,
  selected,
  onSelect,
  formatValue,
  formatAxis,
  tooltipRows,
  height = 260,
}: PeriodLineChartProps) {
  const { ref, width } = useWidth();
  const [hover, setHover] = useState<number | null>(null);

  const count = periods.length;
  const finite = values.filter((v): v is number => v !== null && Number.isFinite(v));
  const ticks = niceTicks(Math.max(...finite, 0) || 1);
  const top = ticks[ticks.length - 1];
  const baseline = height - marginBottom;
  const plotWidth = Math.max(width - marginLeft - marginRight, 0);
  const pitch = count > 0 ? plotWidth / count : 0;
  const y = (v: number) => baseline - (v / top) * (baseline - marginTop);
  const cx = (i: number) => marginLeft + pitch * i + pitch / 2;
  const every = labelEvery(pitch, periods[0]?.label.length > 3 ? 44 : 32);
  const showValues = pitch >= 56;
  const showDots = pitch >= 10;
  const interactive = count <= 120;

  const path = values
    .map((v, i) => (v === null ? null : `${cx(i)},${y(v)}`))
    .reduce<string[]>((parts, point, i) => {
      if (point === null) return parts;
      parts.push(`${i === 0 || values[i - 1] === null ? 'M' : 'L'}${point}`);
      return parts;
    }, [])
    .join(' ');

  const lastIndex = values.reduce<number>((last, v, i) => (v !== null ? i : last), -1);
  const select = (i: number) => onSelect(periods[i].key === selected ? null : periods[i].key);
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(i);
    }
  };
  const hovered = hover !== null ? periods[hover] : undefined;
  const selectedIndex = periods.findIndex((p) => p.key === selected);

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
                {formatAxis(t)}
              </text>
            </g>
          ))}
          {selectedIndex >= 0 && (
            <line
              x1={cx(selectedIndex)}
              x2={cx(selectedIndex)}
              y1={marginTop - 8}
              y2={baseline}
              className="pointer-events-none stroke-chart-emphasis/50"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          )}
          <path
            d={path}
            fill="none"
            className="pointer-events-none stroke-chart-emphasis"
            strokeWidth={2.25}
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity={selected ? 0.45 : 1}
          />
          {periods.map((p, i) => {
            const v = values[i];
            const isSelected = p.key === selected;
            return (
              <g
                key={p.key}
                role={interactive ? 'button' : undefined}
                tabIndex={interactive ? 0 : undefined}
                aria-pressed={interactive ? isSelected : undefined}
                aria-label={interactive ? `${p.long}: ${v === null ? 'no data' : formatValue(v)}` : undefined}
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
                {v !== null && (showDots || isSelected || hover === i || i === lastIndex) && (
                  <circle
                    cx={cx(i)}
                    cy={y(v)}
                    r={isSelected || hover === i ? 5 : 3.5}
                    strokeWidth={2}
                    className={cn(
                      'pointer-events-none stroke-chart-emphasis',
                      p.partial ? 'fill-card' : 'fill-chart-emphasis'
                    )}
                    opacity={selected && !isSelected ? 0.45 : 1}
                  />
                )}
                {v !== null && (showValues || isSelected || i === lastIndex) && (
                  <text
                    x={cx(i)}
                    y={y(v) - 10}
                    textAnchor="middle"
                    className={cn(
                      'pointer-events-none',
                      selected && !isSelected ? 'fill-muted-foreground' : 'fill-foreground'
                    )}
                    fontSize={11}
                    fontWeight={isSelected ? 700 : 500}
                  >
                    {formatAxis(v)}
                  </text>
                )}
                {i % every === 0 && (
                  <text
                    x={cx(i)}
                    y={baseline + 16}
                    textAnchor="middle"
                    className={cn('pointer-events-none', isSelected ? 'fill-foreground' : 'fill-muted-foreground')}
                    fontSize={11}
                    fontWeight={isSelected ? 700 : 500}
                  >
                    {p.label}
                  </text>
                )}
                {p.sub && (i === 0 || periods[i - 1].sub !== p.sub) && (
                  <text
                    x={i === 0 ? cx(i) - 8 : cx(i)}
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
        </svg>
      )}
      {hovered && hover !== null && (
        <ChartTooltip
          x={cx(hover)}
          y={8}
          containerWidth={width}
          title={hovered.long}
          note={
            hovered.partial
              ? 'Incomplete period: the date range cuts it short (hollow point).'
              : hovered.key === selected
                ? 'Click again to clear the selection.'
                : 'Click to filter the page to this period.'
          }
          rows={[
            {
              label: seriesLabel,
              value: values[hover] === null ? 'No data' : formatValue(values[hover] as number),
              swatch: 'bg-chart-emphasis',
              strong: true,
            },
            ...(tooltipRows?.(hover) ?? []),
          ]}
        />
      )}
    </div>
  );
}
