import { useEffect, useRef, useState } from 'react';

import type { MonthPoint } from './use-regular-donors-trend';

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const numberFormat = new Intl.NumberFormat('en-GB');

const height = 400;
const marginX = 16;
const barsTop = 124;
const baseline = height - 48;
const yoyLineY = 30;
const momLineY = 78;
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
    text: `${sign}${numberFormat.format(Math.abs(diff))} (${sign}${Math.abs(pct).toFixed(1)}%)`,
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
  const text = `${label} ${delta.text}`;
  const pillWidth = text.length * 7.4 + 22;
  const mid = pill === 'end' ? x2 - pillWidth / 2 : (x1 + x2) / 2;

  return (
    <g className="stroke-muted-foreground" fill="none" strokeWidth={1.5}>
      <path d={`M${x1} ${drop1} V${y} H${x2} V${drop2 - 6}`} strokeLinejoin="round" />
      <path
        d={`M${x2 - 5} ${drop2 - 8} L${x2} ${drop2} L${x2 + 5} ${drop2 - 8}`}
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
        className={delta.positive ? 'fill-rb-green' : 'fill-rb-red'}
      />
      <text
        x={mid}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        stroke="none"
        className={delta.positive ? 'fill-rb-black' : 'fill-rb-white'}
        fontSize={13}
        fontWeight={600}
      >
        {text}
      </text>
    </g>
  );
}

/** Bars for the last 13 months, with year-over-year and month-over-month comparisons. Numbers use Inter. */
export function DonorsBarChart({ points }: { points: MonthPoint[] }) {
  const { ref, width } = useWidth();
  const count = points.length;
  const current = points[count - 1];
  const previous = count >= 2 ? points[count - 2] : undefined;
  const lastYear = count >= 13 ? points[count - 13] : undefined;

  const max = Math.max(...points.map((p) => p.value), 1);
  const pitch = count > 0 ? Math.max(width - marginX * 2, 0) / count : 0;
  const barWidth = pitch * 0.62;
  const scaleY = (v: number) => baseline - (v / max) * (baseline - barsTop);
  const cx = (i: number) => marginX + pitch * i + pitch / 2;
  const showAllLabels = pitch >= 52;
  const labelTop = (i: number) => scaleY(points[i].value) - 22;

  return (
    <div ref={ref} className="w-full">
      {width > 0 && count > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Regular donors per month. ${numberFormat.format(current.value)} in ${monthNames[current.month - 1]} ${current.year}.`}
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
              ? 'fill-primary'
              : isCompared
                ? 'fill-muted-foreground'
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
                  <title>{`${monthNames[p.month - 1]} ${p.year}: ${numberFormat.format(p.value)}`}</title>
                </rect>
                {(showAllLabels || isCurrent || isCompared) && (
                  <text
                    x={cx(i)}
                    y={top - 8}
                    textAnchor="middle"
                    className="fill-foreground"
                    fontSize={12}
                    fontWeight={isCurrent ? 700 : 600}
                  >
                    {numberFormat.format(p.value)}
                  </text>
                )}
                <text
                  x={cx(i)}
                  y={baseline + 18}
                  textAnchor="middle"
                  className="fill-muted-foreground"
                  fontSize={12}
                  fontWeight={600}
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

          {lastYear && (
            <Bracket
              label="YoY"
              delta={formatDelta(current.value, lastYear.value)}
              x1={cx(0)}
              x2={cx(count - 1) + barWidth * 0.28}
              y={yoyLineY}
              drop1={labelTop(0)}
              drop2={labelTop(count - 1)}
            />
          )}
          {previous && (
            <Bracket
              label="MoM"
              pill="end"
              delta={formatDelta(current.value, previous.value)}
              x1={cx(count - 2)}
              x2={cx(count - 1) - barWidth * 0.28}
              y={momLineY}
              drop1={labelTop(count - 2)}
              drop2={labelTop(count - 1)}
            />
          )}
        </svg>
      )}
    </div>
  );
}
