import { useState, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils';

import { formatKronerPrecise, formatNumber, formatPercent, formatShort } from '../format';
import type { AmountBar } from './amounts';
import { niceTicks, useWidth } from './chart-utils';
import { ChartTooltip } from './ui';

const marginLeft = 48;
const marginTop = 24;
const marginBottom = 40;

function useSelectable(selected: string | null, onSelect: (bar: AmountBar | null) => void) {
  const select = (bar: AmountBar) => {
    if (bar.amount === null) return;
    onSelect(bar.key === selected ? null : bar);
  };
  const onKey = (e: KeyboardEvent, bar: AmountBar) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(bar);
    }
  };
  return { select, onKey };
}

/**
 * Pareto chart: share of the monthly value per amount, biggest first, with the cumulative share as a
 * line against a right-hand 0â€“100 % axis and an 80 % reference line.
 */
export function ParetoChart({
  bars,
  selected,
  onSelect,
  height = 340,
}: {
  bars: AmountBar[];
  selected: string | null;
  onSelect: (bar: AmountBar | null) => void;
  height?: number;
}) {
  const { ref, width } = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const { select, onKey } = useSelectable(selected, onSelect);

  const marginRight = 44;
  const total = bars.reduce((s, b) => s + b.value, 0) || 1;
  const shares = bars.map((b) => (b.value / total) * 100);
  const cumulative = shares.reduce<number[]>((acc, s, i) => [...acc, (acc[i - 1] ?? 0) + s], []);
  const ticks = niceTicks(Math.max(...shares, 1));
  const top = ticks[ticks.length - 1];
  const baseline = height - marginBottom;
  const plotWidth = Math.max(width - marginLeft - marginRight, 0);
  const pitch = bars.length ? plotWidth / bars.length : 0;
  const barWidth = Math.min(pitch * 0.66, 56);
  const y = (v: number) => baseline - (v / top) * (baseline - marginTop);
  const yc = (v: number) => baseline - (v / 100) * (baseline - marginTop);
  const cx = (i: number) => marginLeft + pitch * i + pitch / 2;
  const line = cumulative.map((c, i) => `${i === 0 ? 'M' : 'L'}${cx(i)},${yc(c)}`).join(' ');

  return (
    <div ref={ref} className="relative w-full" onMouseLeave={() => setHover(null)}>
      {width > 0 && bars.length > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Pareto chart of monthly value by amount. The top ${bars.length - 1} amounts give ${formatPercent(
            cumulative[Math.max(bars.length - 2, 0)] ?? 0
          )} of the monthly value.`}
          className="font-data"
        >
          <rect width={width} height={height} className="fill-transparent" onClick={() => selected && onSelect(null)} />
          {ticks.map((t) => (
            <g key={t} className="pointer-events-none">
              <line
                x1={marginLeft}
                x2={width - marginRight}
                y1={y(t)}
                y2={y(t)}
                className={t === 0 ? 'stroke-border' : 'stroke-border/60'}
                strokeDasharray={t === 0 ? undefined : '2 4'}
              />
              <text x={marginLeft - 8} y={y(t)} textAnchor="end" dominantBaseline="central" className="fill-muted-foreground" fontSize={11} fontWeight={500}>
                {`${formatNumber(t)} %`}
              </text>
            </g>
          ))}
          {[0, 50, 80, 100].map((t) => (
            <text key={t} x={width - marginRight + 8} y={yc(t)} dominantBaseline="central" className="pointer-events-none fill-chart-emphasis" fontSize={11} fontWeight={t === 80 ? 700 : 500}>
              {`${t} %`}
            </text>
          ))}
          <line
            x1={marginLeft}
            x2={width - marginRight}
            y1={yc(80)}
            y2={yc(80)}
            className="pointer-events-none stroke-chart-emphasis/60"
            strokeDasharray="5 4"
          />
          {bars.map((b, i) => {
            const dimmed = selected !== null && b.key !== selected;
            const h = baseline - y(shares[i]);
            return (
              <g
                key={b.key}
                role={b.amount !== null ? 'button' : undefined}
                tabIndex={b.amount !== null ? 0 : undefined}
                aria-pressed={b.amount !== null ? b.key === selected : undefined}
                aria-label={`${b.label}: ${formatPercent(shares[i])} of monthly value`}
                className={cn('outline-none focus-visible:[&>.hit]:stroke-ring', b.amount !== null && 'cursor-pointer')}
                onClick={() => select(b)}
                onKeyDown={(e) => onKey(e, b)}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <rect x={marginLeft + pitch * i} y={marginTop - 16} width={pitch} height={baseline - marginTop + 16} rx={4} strokeWidth={1.5} className={cn('hit', hover === i ? 'fill-hover' : 'fill-transparent')} />
                <rect
                  x={cx(i) - barWidth / 2}
                  y={baseline - h}
                  width={barWidth}
                  height={h}
                  rx={2}
                  className={cn(b.amount === null ? 'fill-rb-biscuit' : 'fill-chart-base', 'transition-opacity duration-200')}
                  opacity={dimmed ? 0.28 : 1}
                />
                {pitch >= 40 && (
                  <text x={cx(i)} y={baseline - h - 6} textAnchor="middle" className={cn('pointer-events-none', dimmed ? 'fill-muted-foreground' : 'fill-foreground')} fontSize={11} fontWeight={b.key === selected ? 700 : 500}>
                    {formatPercent(shares[i]).replace(',0 %', ' %')}
                  </text>
                )}
                <text x={cx(i)} y={baseline + 16} textAnchor="middle" className={cn('pointer-events-none', b.key === selected ? 'fill-foreground' : 'fill-muted-foreground')} fontSize={11} fontWeight={b.key === selected ? 700 : 500}>
                  {b.amount === null ? 'Other' : formatShort(b.amount)}
                </text>
              </g>
            );
          })}
          <path d={line} fill="none" className="pointer-events-none stroke-chart-emphasis" strokeWidth={2.25} strokeLinejoin="round" />
          {cumulative.map((c, i) => (
            <circle key={bars[i].key} cx={cx(i)} cy={yc(c)} r={bars[i].key === selected ? 5 : 3} className="pointer-events-none fill-chart-emphasis" />
          ))}
          <text x={marginLeft} y={baseline + 33} className="pointer-events-none fill-muted-foreground" fontSize={11} fontWeight={600}>
            Monthly amount (kr.), biggest share of value first
          </text>
        </svg>
      )}
      {hover !== null && bars[hover] && (
        <ChartTooltip
          x={cx(hover)}
          y={8}
          containerWidth={width}
          title={bars[hover].amount === null ? `Other amounts (${bars[hover].label.replace(/\D/g, '')})` : `${bars[hover].label} per month`}
          note={bars[hover].amount === null ? undefined : bars[hover].key === selected ? 'Click again to clear the selection.' : 'Click to highlight this amount across the page.'}
          rows={[
            { label: 'Active agreements', value: formatNumber(bars[hover].count) },
            { label: 'Monthly value', value: formatKronerPrecise(bars[hover].value) },
            { label: 'Share of value', value: formatPercent(shares[hover]), swatch: 'bg-chart-base', strong: true },
            { label: 'Cumulative share', value: formatPercent(cumulative[hover]), swatch: 'bg-chart-emphasis' },
          ]}
        />
      )}
    </div>
  );
}

/** Count per amount, with optional cross-highlight counts drawn solid over faded bars. */
export function AmountBarChart({
  bars,
  highlight,
  highlightLabel,
  selected,
  onSelect,
  height = 300,
}: {
  bars: AmountBar[];
  highlight?: Map<string, number> | null;
  highlightLabel?: string;
  selected: string | null;
  onSelect: (bar: AmountBar | null) => void;
  height?: number;
}) {
  const { ref, width } = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const { select, onKey } = useSelectable(selected, onSelect);

  const marginRight = 8;
  const total = bars.reduce((s, b) => s + b.count, 0) || 1;
  const ticks = niceTicks(Math.max(...bars.map((b) => b.count), 1));
  const top = ticks[ticks.length - 1];
  const baseline = height - marginBottom;
  const plotWidth = Math.max(width - marginLeft - marginRight, 0);
  const pitch = bars.length ? plotWidth / bars.length : 0;
  const barWidth = Math.min(pitch * 0.66, 48);
  const y = (v: number) => baseline - (v / top) * (baseline - marginTop);
  const cx = (i: number) => marginLeft + pitch * i + pitch / 2;
  const highlightTotal = highlight ? [...highlight.values()].reduce((s, v) => s + v, 0) : 0;

  return (
    <div ref={ref} className="relative w-full" onMouseLeave={() => setHover(null)}>
      {width > 0 && bars.length > 0 && (
        <svg width={width} height={height} role="img" aria-label="New agreements per monthly amount." className="font-data">
          <rect width={width} height={height} className="fill-transparent" onClick={() => selected && onSelect(null)} />
          {ticks.map((t) => (
            <g key={t} className="pointer-events-none">
              <line x1={marginLeft} x2={width - marginRight} y1={y(t)} y2={y(t)} className={t === 0 ? 'stroke-border' : 'stroke-border/60'} strokeDasharray={t === 0 ? undefined : '2 4'} />
              <text x={marginLeft - 8} y={y(t)} textAnchor="end" dominantBaseline="central" className="fill-muted-foreground" fontSize={11} fontWeight={500}>
                {formatShort(t)}
              </text>
            </g>
          ))}
          {bars.map((b, i) => {
            const dimmed = selected !== null && b.key !== selected;
            const cross = highlight ? (highlight.get(b.key) ?? 0) : undefined;
            const shown = cross ?? b.count;
            return (
              <g
                key={b.key}
                role={b.amount !== null ? 'button' : undefined}
                tabIndex={b.amount !== null ? 0 : undefined}
                aria-pressed={b.amount !== null ? b.key === selected : undefined}
                aria-label={`${b.label}: ${formatNumber(b.count)} new agreements`}
                className={cn('outline-none focus-visible:[&>.hit]:stroke-ring', b.amount !== null && 'cursor-pointer')}
                onClick={() => select(b)}
                onKeyDown={(e) => onKey(e, b)}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <rect x={marginLeft + pitch * i} y={marginTop - 16} width={pitch} height={baseline - marginTop + 16} rx={4} strokeWidth={1.5} className={cn('hit', hover === i ? 'fill-hover' : 'fill-transparent')} />
                <rect
                  x={cx(i) - barWidth / 2}
                  y={y(b.count)}
                  width={barWidth}
                  height={baseline - y(b.count)}
                  rx={2}
                  className={cn(b.amount === null ? 'fill-rb-biscuit' : 'fill-chart-base', 'transition-opacity duration-200')}
                  opacity={dimmed || cross !== undefined ? 0.28 : 1}
                />
                {cross !== undefined && cross > 0 && (
                  <rect
                    x={cx(i) - barWidth / 2}
                    y={y(cross)}
                    width={barWidth}
                    height={baseline - y(cross)}
                    rx={2}
                    className={cn(b.amount === null ? 'fill-rb-biscuit' : 'fill-chart-base', 'transition-all duration-200')}
                    opacity={dimmed ? 0.35 : 1}
                  />
                )}
                {pitch >= 36 && (
                  <text x={cx(i)} y={y(shown) - 6} textAnchor="middle" className={cn('pointer-events-none', dimmed ? 'fill-muted-foreground' : 'fill-foreground')} fontSize={11} fontWeight={b.key === selected ? 700 : 500}>
                    {formatShort(shown)}
                  </text>
                )}
                <text x={cx(i)} y={baseline + 16} textAnchor="middle" className={cn('pointer-events-none', b.key === selected ? 'fill-foreground' : 'fill-muted-foreground')} fontSize={11} fontWeight={b.key === selected ? 700 : 500}>
                  {b.amount === null ? 'Other' : formatShort(b.amount)}
                </text>
              </g>
            );
          })}
          <text x={marginLeft} y={baseline + 33} className="pointer-events-none fill-muted-foreground" fontSize={11} fontWeight={600}>
            Monthly amount (kr.)
          </text>
        </svg>
      )}
      {hover !== null && bars[hover] && (
        <ChartTooltip
          x={cx(hover)}
          y={8}
          containerWidth={width}
          title={bars[hover].amount === null ? 'Other amounts' : `${bars[hover].label} per month`}
          note={bars[hover].amount === null ? undefined : bars[hover].key === selected ? 'Click again to clear the selection.' : 'Click to see when these agreements started.'}
          rows={[
            { label: 'New agreements', value: formatNumber(bars[hover].count), swatch: 'bg-chart-base', strong: true },
            { label: 'Share of new', value: formatPercent((bars[hover].count / total) * 100) },
            ...(highlight
              ? [
                  { label: highlightLabel ?? 'Selection', value: formatNumber(highlight.get(bars[hover].key) ?? 0), strong: true },
                  {
                    label: 'Share of selection',
                    value: formatPercent(highlightTotal ? ((highlight.get(bars[hover].key) ?? 0) / highlightTotal) * 100 : 0),
                  },
                ]
              : []),
          ]}
        />
      )}
    </div>
  );
}
