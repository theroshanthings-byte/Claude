import Decimal from "decimal.js";
import type { Dataset } from "./analytics/snapshot";
import { buildSnapshot } from "./analytics/snapshot";

export const GOAL_METRICS: Record<string, { label: string; unit: "money" | "count" | "pct"; lowerIsBetter?: boolean }> = {
  collected_revenue: { label: "Collected revenue (last 30 days)", unit: "money" },
  new_patients: { label: "New patients seen (last 30 days)", unit: "count" },
  enquiry_conversion: { label: "Enquiries that booked % (last 30 days)", unit: "pct" },
  no_show_rate: { label: "Missed appointment % (last 30 days)", unit: "pct", lowerIsBetter: true },
  utilisation: { label: "Appointment time used % (last 30 days)", unit: "pct" },
};

/** Current value of a goal metric over the trailing 30 days. null = not enough data. */
export function currentGoalValue(ds: Dataset, metric: string, now = new Date()): Decimal | null {
  const end = now;
  const start = new Date(now.getTime() - 30 * 86400000);
  const s = buildSnapshot(ds, { key: "custom", label: "Last 30 days", current: { start, end }, previous: { start: new Date(start.getTime() - 30 * 86400000), end: start } }, now);
  switch (metric) {
    case "collected_revenue": return s.cur.rev.collected;
    case "new_patients": return new Decimal(s.cur.appts.newPatients);
    case "enquiry_conversion": return s.cur.funnel.enquiryToBooking === null ? null : new Decimal(s.cur.funnel.enquiryToBooking);
    case "no_show_rate": return s.cur.appts.missedRate === null ? null : new Decimal(s.cur.appts.missedRate);
    case "utilisation": return s.cur.util.pct === null ? null : new Decimal(s.cur.util.pct);
    default: return null;
  }
}

/** Progress 0-100 from baseline to target (works for lower-is-better targets too). */
export function goalProgress(baseline: Decimal, target: Decimal, current: Decimal | null): number | null {
  if (current === null) return null;
  const span = target.minus(baseline);
  if (span.isZero()) return current.equals(target) ? 100 : 0;
  const p = current.minus(baseline).div(span).times(100).toNumber();
  return Math.max(0, Math.min(100, Math.round(p)));
}
