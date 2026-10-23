import { useEffect, useRef, useState } from 'react';

import type { MonthPoint } from './use-regular-donors-trend';

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const numberFormat = new Intl.NumberFormat('en-GB');

const height = 380;
const marginX = 16;
const barsTop = 44;
const baseline = height - 48;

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

/** Bars for the last 13 months. Numbers and month labels use Inter for legibility. */
export function DonorsBarChart({ points }: { points: MonthPoint[] }) {
  const { ref, width } = useWidth();
  const count = points.length;
  const current = points[count - 1];

  const max = Math.max(...points.map((p) => p.value), 1);
  const pitch = count > 0 ? Math.max(width - marginX * 2, 0) / count : 0;
  const barWidth = pitch * 0.62;
  const scaleY = (v: number) => baseline - (v / max) * (baseline - barsTop);
  const cx = (i: number) => marginX + pitch * i + pitch / 2;
  const showAllLabels = pitch >= 52;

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
            const top = scaleY(p.value);
            return (
              <g key={p.date}>
                <rect
                  x={cx(i) - barWidth / 2}
                  y={top}
                  width={barWidth}
                  height={baseline - top}
                  rx={3}
                  className={isCurrent ? 'fill-rb-plum' : 'fill-rb-red'}
                >
                  <title>{`${monthNames[p.month - 1]} ${p.year}: ${numberFormat.format(p.value)}`}</title>
                </rect>
                {(showAllLabels || isCurrent) && (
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
        </svg>
      )}
    </div>
  );
}
