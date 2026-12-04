import type { DateRange, Grain } from '@/queries';

const DAY = 86_400_000;
const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthLong = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const weekdayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const grainLabels: Record<Grain, string> = {
  year: 'Year',
  month: 'Month',
  week: 'Week',
  day: 'Day',
};

/** Most periods a chart may show; beyond this the user is asked to narrow the range. */
export const maxPeriods = 400;

/** One bar or point on a time chart. */
export interface Period {
  /** The model's grain key, e.g. "2026-03", "2026-W03", "2026", or an ISO date. */
  key: string;
  start: string;
  end: string;
  /** The range cuts this period short, so its value isn't comparable with full periods. */
  partial: boolean;
  /** Axis label. */
  label: string;
  /** Second axis line, shown where it changes (year under months, month under days). */
  sub: string;
  /** Full name for tooltips and headings. */
  long: string;
}

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return toIso(new Date(parseIso(iso).getTime() + days * DAY));
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseIso(to).getTime() - parseIso(from).getTime()) / DAY) + 1;
}

/** "3 Dec 2026" */
export function formatDate(iso: string): string {
  const d = parseIso(iso);
  return `${d.getUTCDate()} ${monthShort[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "1 Jan – 3 Dec 2026", dropping the first year when both dates share it. */
export function formatRange({ from, to }: DateRange): string {
  const a = parseIso(from);
  const b = parseIso(to);
  if (from === to) return formatDate(from);
  const sameYear = a.getUTCFullYear() === b.getUTCFullYear();
  const left = sameYear ? `${a.getUTCDate()} ${monthShort[a.getUTCMonth()]}` : formatDate(from);
  return `${left} – ${formatDate(to)}`;
}

function mondayOf(iso: string): string {
  const day = parseIso(iso).getUTCDay();
  return addDays(iso, -((day + 6) % 7));
}

/** The default range for a grain, ending on the model's today. */
export function defaultRange(grain: Grain, today: string): DateRange {
  const t = parseIso(today);
  const y = t.getUTCFullYear();
  const m = t.getUTCMonth();
  switch (grain) {
    case 'year':
      return { from: `${y - 4}-01-01`, to: today };
    case 'month':
      return { from: toIso(new Date(Date.UTC(y, m - 12, 1))), to: today };
    case 'week':
      return { from: addDays(mondayOf(today), -7 * 25), to: today };
    case 'day':
      return { from: addDays(today, -29), to: today };
  }
}

/** Year to date for the KPI cards: 1 January to yesterday (today is incomplete, so it's left out). */
export function ytdRange(today: string): DateRange {
  const to = addDays(today, -1);
  const year = parseIso(to).getUTCFullYear();
  return { from: `${year}-01-01`, to };
}

/** Roughly how many periods a range holds at a grain. */
export function estimatePeriods(grain: Grain, range: DateRange): number {
  const days = daysBetween(range.from, range.to);
  if (grain === 'day') return days;
  if (grain === 'week') return Math.ceil(days / 7) + 1;
  if (grain === 'month') return Math.ceil(days / 28) + 1;
  return Math.ceil(days / 365) + 1;
}

function fullLength(grain: Grain, start: string): number {
  const d = parseIso(start);
  const y = d.getUTCFullYear();
  if (grain === 'day') return 1;
  if (grain === 'week') return 7;
  if (grain === 'month') return new Date(Date.UTC(y, d.getUTCMonth() + 1, 0)).getUTCDate();
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
}

/** Builds the labels of a period from the model's key and the dates it covers in the range. */
export function toPeriod(grain: Grain, key: string, start: string, end: string): Period {
  const s = parseIso(start);
  const e = parseIso(end);
  const partial = daysBetween(start, end) < fullLength(grain, start);
  switch (grain) {
    case 'year':
      return { key, start, end, partial, label: key, sub: '', long: key };
    case 'month': {
      const [y, m] = key.split('-').map(Number);
      if (!monthShort[m - 1]) return { key, start, end, partial, label: key, sub: '', long: key };
      return {
        key,
        start,
        end,
        partial,
        label: monthShort[m - 1],
        sub: String(y),
        long: `${monthLong[m - 1]} ${y}`,
      };
    }
    case 'week': {
      const [y, w] = key.split('-W');
      const days =
        s.getUTCMonth() === e.getUTCMonth()
          ? `${s.getUTCDate()}–${e.getUTCDate()} ${monthShort[e.getUTCMonth()]}`
          : `${s.getUTCDate()} ${monthShort[s.getUTCMonth()]} – ${e.getUTCDate()} ${monthShort[e.getUTCMonth()]}`;
      return {
        key,
        start,
        end,
        partial,
        label: `W${Number(w)}`,
        sub: y,
        long: `Week ${Number(w)}, ${y} · ${days}`,
      };
    }
    case 'day':
      return {
        key,
        start,
        end,
        partial: false,
        label: String(s.getUTCDate()),
        sub: `${monthShort[s.getUTCMonth()]} ${s.getUTCFullYear()}`,
        long: `${weekdayShort[s.getUTCDay()]} ${formatDate(start)}`,
      };
  }
}
