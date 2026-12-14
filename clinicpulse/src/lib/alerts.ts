/**
 * Alerts: rules evaluated on the last 30 days (vs the 30 days before) using clinic thresholds.
 * Each alert has a stable key per month so it is created once and can be marked read.
 * Alerts describe business metrics only. They never give clinical advice.
 */
import type { PrismaClient } from "@prisma/client";
import { buildSnapshot, type Dataset } from "./analytics/snapshot";
import { resolvePeriod } from "./periods";
import { zonedParts } from "./locale";

export type Thresholds = { missedRatePct: number; utilisationPct: number; collectionPct: number; revenueDropPct: number; unansweredReviews: number };
export const DEFAULT_THRESHOLDS: Thresholds = { missedRatePct: 15, utilisationPct: 50, collectionPct: 85, revenueDropPct: 15, unansweredReviews: 5 };

export function thresholdsOf(settings: unknown): Thresholds {
  const a = (settings && typeof settings === "object" ? (settings as Record<string, unknown>).alerts : null) as Partial<Thresholds> | null;
  const out = { ...DEFAULT_THRESHOLDS };
  if (a) for (const k of Object.keys(out) as (keyof Thresholds)[]) if (typeof a[k] === "number" && Number.isFinite(a[k])) out[k] = a[k] as number;
  return out;
}

export type Alert = { key: string; severity: "info" | "warning" | "critical"; title: string; body: string };

export function computeAlerts(ds: Dataset, t: Thresholds, now = new Date()): Alert[] {
  const tz = ds.clinic.timezone;
  const p = zonedParts(now, tz);
  const ymd = (d: Date) => { const z = zonedParts(d, tz); return `${z.year}-${String(z.month).padStart(2, "0")}-${String(z.day).padStart(2, "0")}`; };
  const period = resolvePeriod("custom", tz, now, { from: ymd(new Date(now.getTime() - 29 * 86400000)), to: ymd(now) });
  const s = buildSnapshot(ds, period, now);
  const m = `${p.year}-${String(p.month).padStart(2, "0")}`;
  const out: Alert[] = [];
  const c = s.cur;
  if (c.appts.missedRate !== null && c.appts.missedRate > t.missedRatePct)
    out.push({ key: `missed:${m}`, severity: c.appts.missedRate > t.missedRatePct * 1.5 ? "critical" : "warning", title: "Missed appointments are high", body: `${c.appts.missedRate.toFixed(1)}% of confirmed appointments in the last 30 days were missed (your alert level is ${t.missedRatePct}%). Reminder calls or messages the day before often help.` });
  if (c.util.pct !== null && c.util.pct < t.utilisationPct)
    out.push({ key: `util:${m}`, severity: "warning", title: "Doctor time is under-used", body: `Only ${c.util.pct.toFixed(0)}% of scheduled doctor time was booked in the last 30 days (alert level ${t.utilisationPct}%). See Appointments for the quietest days and hours.` });
  if (c.collectionRate !== null && c.collectionRate < t.collectionPct)
    out.push({ key: `collect:${m}`, severity: "warning", title: "Unpaid bills are building up", body: `${c.collectionRate.toFixed(0)}% of billed revenue was collected in the last 30 days (alert level ${t.collectionPct}%).` });
  if (s.revenueGrowth !== null && s.revenueGrowth < -t.revenueDropPct)
    out.push({ key: `revdrop:${m}`, severity: s.revenueGrowth < -2 * t.revenueDropPct ? "critical" : "warning", title: "Revenue dropped", body: `Revenue for the last 30 days is ${Math.abs(s.revenueGrowth).toFixed(1)}% lower than the 30 days before. Check Revenue by service and doctor for where it fell.` });
  if (c.profit !== null && c.profit.isNegative())
    out.push({ key: `loss:${m}`, severity: "critical", title: "Expenses were higher than revenue", body: "Over the last 30 days the clinic spent more than it earned. Review Financial Health and the break-even calculator." });
  if (s.reviews.unresponded > t.unansweredReviews)
    out.push({ key: `reviews:${m}`, severity: "info", title: "Reviews are waiting for a reply", body: `${s.reviews.unresponded} reviews have not been answered. Draft replies are on the Marketing page.` });
  const lowRecent = ds.reviews.filter((r) => r.rating <= 2 && r.date >= period.current.start).length;
  if (lowRecent > 0)
    out.push({ key: `lowreview:${m}:${lowRecent}`, severity: "warning", title: "New low rating", body: `${lowRecent} review(s) of 2 stars or less in the last 30 days.` });
  if (s.followUps.length > 0)
    out.push({ key: `followups:${m}`, severity: "info", title: "Patients due for a follow-up", body: `${s.followUps.length} patients are past their usual follow-up interval and have no booking. See Patient Retention.` });
  return out;
}

/** Create new alerts and remove unread ones that no longer apply. Read alerts are kept as history. */
export async function syncAlerts(db: PrismaClient, ds: Dataset, now = new Date()) {
  const alerts = computeAlerts(ds, thresholdsOf(ds.clinic.settings), now);
  const clinicId = ds.clinic.id;
  for (const a of alerts) {
    await db.notification.upsert({ where: { clinicId_key: { clinicId, key: a.key } }, update: { title: a.title, body: a.body, severity: a.severity }, create: { clinicId, ...a } });
  }
  await db.notification.deleteMany({ where: { clinicId, readAt: null, key: { notIn: alerts.map((a) => a.key) } } });
  return alerts.length;
}
