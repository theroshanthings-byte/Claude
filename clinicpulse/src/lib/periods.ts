import { zonedParts, zonedTimeToUtc } from "./locale";

export type PeriodKey = "today" | "week" | "month" | "last_month" | "quarter" | "year" | "custom";
export type Range = { start: Date; end: Date };
export type Period = { key: PeriodKey; label: string; current: Range; previous: Range };

export const PERIOD_LABELS: Record<PeriodKey, string> = {
  today: "Today", week: "This week", month: "This month", last_month: "Last month", quarter: "This quarter", year: "This year", custom: "Custom range",
};

function startOfDay(y: number, m: number, d: number, tz: string) {
  return zonedTimeToUtc(y, m, d, 0, 0, tz);
}

/**
 * Resolve a period in the clinic's timezone. "current" is [start, end) - end is exclusive.
 * "previous" is the equivalent period immediately before (same length for to-date periods,
 * i.e. "this month so far" is compared with the same number of days of last month).
 */
export function resolvePeriod(key: PeriodKey, tz: string, now = new Date(), custom?: { from: string; to: string }): Period {
  const p = zonedParts(now, tz);
  const todayStart = startOfDay(p.year, p.month, p.day, tz);
  const tomorrowStart = new Date(todayStart.getTime() + 86400000);
  let start: Date;
  let end: Date = tomorrowStart;
  let prevStart: Date;
  let prevEnd: Date;
  const shiftMonths = (y: number, m: number, delta: number) => {
    const idx = y * 12 + (m - 1) + delta;
    return { y: Math.floor(idx / 12), m: (idx % 12) + 1 };
  };
  switch (key) {
    case "today":
      start = todayStart;
      prevStart = new Date(start.getTime() - 86400000);
      prevEnd = start;
      break;
    case "week": {
      const dow = (p.weekday + 6) % 7; // Monday = 0
      start = new Date(todayStart.getTime() - dow * 86400000);
      prevStart = new Date(start.getTime() - 7 * 86400000);
      prevEnd = new Date(end.getTime() - 7 * 86400000);
      break;
    }
    case "month": {
      start = startOfDay(p.year, p.month, 1, tz);
      const pm = shiftMonths(p.year, p.month, -1);
      prevStart = startOfDay(pm.y, pm.m, 1, tz);
      prevEnd = new Date(prevStart.getTime() + (end.getTime() - start.getTime()));
      if (prevEnd > start) prevEnd = start;
      break;
    }
    case "last_month": {
      const lm = shiftMonths(p.year, p.month, -1);
      start = startOfDay(lm.y, lm.m, 1, tz);
      end = startOfDay(p.year, p.month, 1, tz);
      const pm = shiftMonths(lm.y, lm.m, -1);
      prevStart = startOfDay(pm.y, pm.m, 1, tz);
      prevEnd = start;
      break;
    }
    case "quarter": {
      const qm = Math.floor((p.month - 1) / 3) * 3 + 1;
      start = startOfDay(p.year, qm, 1, tz);
      const pq = shiftMonths(p.year, qm, -3);
      prevStart = startOfDay(pq.y, pq.m, 1, tz);
      prevEnd = new Date(Math.min(prevStart.getTime() + (end.getTime() - start.getTime()), start.getTime()));
      break;
    }
    case "year":
      start = startOfDay(p.year, 1, 1, tz);
      prevStart = startOfDay(p.year - 1, 1, 1, tz);
      prevEnd = new Date(Math.min(prevStart.getTime() + (end.getTime() - start.getTime()), start.getTime()));
      break;
    case "custom": {
      const [fy, fm, fd] = (custom?.from ?? "").split("-").map(Number);
      const [ty, tm, td] = (custom?.to ?? "").split("-").map(Number);
      if (!fy || !ty) return resolvePeriod("month", tz, now);
      start = startOfDay(fy, fm, fd, tz);
      end = new Date(startOfDay(ty, tm, td, tz).getTime() + 86400000);
      if (end <= start) return resolvePeriod("month", tz, now);
      const len = end.getTime() - start.getTime();
      prevEnd = start;
      prevStart = new Date(start.getTime() - len);
      break;
    }
  }
  return { key, label: PERIOD_LABELS[key], current: { start, end }, previous: { start: prevStart, end: prevEnd } };
}

export function inRange(d: Date, r: Range) {
  return d >= r.start && d < r.end;
}
