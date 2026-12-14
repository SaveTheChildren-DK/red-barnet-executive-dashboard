import { useEffect, useRef, useState } from 'react';

/** Index of the last period in the run of periods sharing the second axis label (e.g. the year) that starts at `start`. */
export function groupEnd(periods: readonly { sub: string }[], start: number): number {
  let end = start;
  while (end + 1 < periods.length && periods[end + 1].sub === periods[start].sub) end++;
  return end;
}

/** Tracks the width of a container so SVG charts can fill it. */
export function useWidth() {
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

/** Rounded axis ticks from zero up to at least `max`. */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0, 1];
  const raw = max / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((f) => f * power).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = 0; v < max + step * 0.999; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return ticks;
}

/** Shows every n-th axis label so labels never collide. */
export function labelEvery(pitch: number, minSpacing = 40): number {
  return Math.max(1, Math.ceil(minSpacing / Math.max(pitch, 1)));
}
