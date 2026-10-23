import { useEffect, useRef, useState } from 'react';

import { formatMillions, formatNumber } from './format';

export interface RevenuePoint {
  date: string;
  year: number;
  month: number;
  value: number;
}

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const height = 380;
const marginX = 16;
const barsTop = 36;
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

/** Monthly bars: primary colour for the current month, biscuit for the others. */
export function MonthlyBarChart({
  points,
  label,
  formatLabel = formatMillions,
}: {
  points: RevenuePoint[];
  label: string;
  formatLabel?: (value: number) => string;
}) {
  const { ref, width } = useWidth();
  const count = points.length;
  const current = points[count - 1];

  const max = Math.max(...points.map((p) => p.value), 1);
  const pitch = count > 0 ? Math.max(width - marginX * 2, 0) / count : 0;
  const barWidth = pitch * 0.62;
  const scaleY = (v: number) => baseline - (Math.max(v, 0) / max) * (baseline - barsTop);
  const cx = (i: number) => marginX + pitch * i + pitch / 2;
  const showAllLabels = pitch >= 52;

  return (
    <div ref={ref} className="w-full">
      {width > 0 && count > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`${label} per month. ${formatNumber(Math.round(current.value))} in ${monthNames[current.month - 1]} ${current.year}.`}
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
                  className={isCurrent ? 'fill-primary' : 'fill-rb-biscuit'}
                >
                  <title>{`${monthNames[p.month - 1]} ${p.year}: ${formatNumber(Math.round(p.value))}`}</title>
                </rect>
                {(showAllLabels || isCurrent) && (
                  <text
                    x={cx(i)}
                    y={top - 8}
                    textAnchor="middle"
                    className="fill-foreground"
                    fontSize={12}
                    fontWeight={500}
                  >
                    {formatLabel(p.value)}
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
        </svg>
      )}
    </div>
  );
}
