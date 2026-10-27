import { useEffect, useRef, useState } from 'react';

import { formatCompact, formatNumber, formatPercent } from './format';
import type { MonthPoint } from './use-regular-donors-trend';

export type Comparison = 'YoY' | 'MoM';

const comparisonOptions: readonly Comparison[] = ['YoY', 'MoM'];

/** Pick one comparison at a time; clicking the selected one clears it. */
export function ComparisonToggle({
  points,
  value,
  onChange,
}: {
  points: MonthPoint[];
  value: Comparison | null;
  onChange: (comparison: Comparison | null) => void;
}) {
  const count = points.length;
  const hasLastYear = count >= 13;
  const hasPrevious = count >= 2;

  return (
    <div role="group" aria-label="Comparison" className="inline-flex rounded-lg border border-border bg-muted p-100">
      {comparisonOptions.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={value === c}
          disabled={c === 'YoY' ? !hasLastYear : !hasPrevious}
          onClick={() => onChange(value === c ? null : c)}
          className={`rounded-md px-300 py-100 text-300 leading-300 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-40 ${
            value === c ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const height = 400;
const marginX = 16;
const barsTop = 100;
/** Bars start at this value rather than zero, to make growth easier to see. */
const axisMin = 40000;
const baseline = height - 48;
const bracketY = 30;
const pillHeight = 26;

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}

function formatDelta(current: number, base: number) {
  const diff = current - base;
  const pct = base === 0 ? 0 : (diff / base) * 100;
  const sign = diff > 0 ? '+' : diff < 0 ? '−' : '';
  return {
    positive: diff >= 0,
    text: `${sign}${formatNumber(Math.abs(diff))} (${sign}${formatPercent(Math.abs(pct))})`,
  };
}

interface BracketProps {
  label: string;
  delta: ReturnType<typeof formatDelta>;
  x1: number;
  x2: number;
  y: number;
  drop1: number;
  drop2: number;
  /** Where the pill sits on the line: centred, or ending at the right-hand drop. */
  pill?: 'center' | 'end';
}

/** Think-cell style difference bracket: a line across two bars with a pill in the middle. */
function Bracket({ label, delta, x1, x2, y, drop1, drop2, pill = 'center' }: BracketProps) {
  const text = delta.text;
  const pillWidth = text.length * 6.8 + 18;
  const mid = pill === 'end' ? x2 - pillWidth / 2 + 20 : (x1 + x2) / 2;

  return (
    <g className="stroke-rb-plum" fill="none" strokeWidth={1.25} role="img" aria-label={`${label} ${delta.text}`}>
      <path d={`M${x1} ${drop1} V${y} H${x2} V${drop2 - 6}`} strokeLinejoin="round" />
      <path
        d={`M${x2 - 4.5} ${drop2 - 7} L${x2} ${drop2} L${x2 + 4.5} ${drop2 - 7}`}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x={mid - pillWidth / 2}
        y={y - pillHeight / 2}
        width={pillWidth}
        height={pillHeight}
        rx={pillHeight / 2}
        stroke="none"
        className="fill-rb-plum"
      />
      <text
        x={mid}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        stroke="none"
        className="fill-white"
        fontSize={12}
        fontWeight={600}
      >
        {text}
      </text>
    </g>
  );
}

/** Bars for the last 13 months, with year-over-year and month-over-month comparisons. Numbers use Inter. */
export function DonorsBarChart({
  points,
  selected,
}: {
  points: MonthPoint[];
  selected: Comparison | null;
}) {
  const { ref, width } = useWidth();
  const shown = { YoY: selected === 'YoY', MoM: selected === 'MoM' };
  const count = points.length;
  const current = points[count - 1];
  const previous = count >= 2 ? points[count - 2] : undefined;
  const lastYear = count >= 13 ? points[count - 13] : undefined;

  const max = Math.max(...points.map((p) => p.value), 1);
  const pitch = count > 0 ? Math.max(width - marginX * 2, 0) / count : 0;
  const barWidth = pitch * 0.62;
  const scaleY = (v: number) =>
    baseline - ((Math.max(v, axisMin) - axisMin) / (max - axisMin || 1)) * (baseline - barsTop);
  const cx = (i: number) => marginX + pitch * i + pitch / 2;
  const showAllLabels = pitch >= 52;
  const labelTop = (i: number) => scaleY(points[i].value) - 22;
  const isHighlighted = (i: number) =>
    (shown.YoY && lastYear !== undefined && i === count - 13) || (shown.MoM && i === count - 2);

  return (
    <div ref={ref} className="w-full">
      {width > 0 && count > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Regular donors per month. ${formatNumber(current.value)} in ${monthNames[current.month - 1]} ${current.year}.`}
          className="font-data"
        >
          <line
            x1={marginX}
            x2={width - marginX}
            y1={baseline}
            y2={baseline}
            className="stroke-border"
            strokeWidth={1}
          />

          {points.map((p, i) => {
            const isCurrent = i === count - 1;
            const isCompared = i === count - 2 || (lastYear !== undefined && i === count - 13);
            const top = scaleY(p.value);
            const fill = isCurrent
              ? 'fill-primary dark:fill-rb-mustard'
              : isHighlighted(i)
                ? 'fill-rb-plum'
                : 'fill-rb-light-grey';
            return (
              <g key={p.date}>
                <rect
                  x={cx(i) - barWidth / 2}
                  y={top}
                  width={barWidth}
                  height={baseline - top}
                  rx={3}
                  className={fill}
                >
                  <title>{`${monthNames[p.month - 1]} ${p.year}: ${formatNumber(p.value)}`}</title>
                </rect>
                {(showAllLabels || isCurrent || isCompared) && (
                  <text
                    x={cx(i)}
                    y={top - 8}
                    textAnchor="middle"
                    className="fill-foreground"
                    fontSize={12}
                    fontWeight={500}
                  >
                    {isCurrent ? formatNumber(p.value) : formatCompact(p.value)}
                  </text>
                )}
                <text
                  x={cx(i)}
                  y={baseline + 18}
                  textAnchor="middle"
                  className="fill-muted-foreground"
                  fontSize={12}
                  fontWeight={500}
                >
                  {monthNames[p.month - 1]}
                </text>
                {(i === 0 || p.month === 1) && (
                  <text
                    x={cx(i)}
                    y={baseline + 35}
                    textAnchor="middle"
                    className="fill-muted-foreground"
                    fontSize={12}
                    fontWeight={500}
                  >
                    {p.year}
                  </text>
                )}
              </g>
            );
          })}

          {lastYear && shown.YoY && (
            <Bracket
              label="YoY"
              delta={formatDelta(current.value, lastYear.value)}
              x1={cx(0)}
              x2={cx(count - 1)}
              y={bracketY}
              drop1={labelTop(0)}
              drop2={labelTop(count - 1)}
            />
          )}
          {previous && shown.MoM && (
            <Bracket
              label="MoM"
              pill="end"
              delta={formatDelta(current.value, previous.value)}
              x1={cx(count - 2)}
              x2={cx(count - 1)}
              y={bracketY}
              drop1={labelTop(count - 2)}
              drop2={labelTop(count - 1)}
            />
          )}
        </svg>
      )}
    </div>
  );
}
