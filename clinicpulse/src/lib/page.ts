import "server-only";
import { cache } from "react";
import Decimal from "decimal.js";
import { prisma } from "./db";
import { redirect } from "next/navigation";
import { getClinicContext, ForbiddenError } from "./tenant";
import { loadDataset, filterBranch } from "./dataset";
import { buildSnapshot } from "./analytics/snapshot";
import { resolvePeriod, type PeriodKey } from "./periods";
import { formatMoney, formatNumber } from "./money";
import { formatDate } from "./locale";
import { generateRecommendations } from "./advisor/rules";
import { healthScore } from "./analytics/health";
import type { Permission } from "./rbac";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const PERIODS: PeriodKey[] = ["today", "week", "month", "last_month", "quarter", "year", "custom"];

/** Page-level context: a missing permission sends the user to the dashboard with a notice instead of an error page. */
export const loadContext = cache(async (perm: Permission = "view:dashboard") => {
  try { return await getClinicContext(perm); }
  catch (e) { if (e instanceof ForbiddenError) redirect("/dashboard?denied=1"); throw e; }
});

/** Everything an analytics page needs, computed once per request. */
export async function loadPage(sp: Awaited<SearchParams>, perm: Permission = "view:dashboard") {
  const { auth, clinic } = await loadContext(perm);
  const key = (PERIODS.includes(sp.period as PeriodKey) ? sp.period : "month") as PeriodKey;
  const period = resolvePeriod(key, clinic.timezone, new Date(), { from: String(sp.from ?? ""), to: String(sp.to ?? "") });
  let ds = await loadDataset(prisma, clinic.id);
  const branchId = typeof sp.branch === "string" && ds.branches.some((b) => b.id === sp.branch) ? sp.branch : null;
  if (branchId) ds = filterBranch(ds, branchId);
  const snap = buildSnapshot(ds, period);
  const fmt = {
    money: (v: Decimal | number | string) => formatMoney(v, clinic.currency, clinic.locale),
    compact: (v: Decimal | number | string) => formatMoney(v, clinic.currency, clinic.locale, { compact: true }),
    num: (v: number | null) => formatNumber(v, clinic.locale),
    date: (d: Date | string | null) => formatDate(d, clinic.dateFormat, clinic.timezone),
    pct: (v: number | null) => (v === null ? "—" : `${v}%`),
  };
  const recs = generateRecommendations(snap, fmt);
  const health = healthScore(snap);
  return { auth, clinic, ds, snap, fmt, recs, health, period, branchId };
}

export function qs(sp: Awaited<SearchParams>, extra: Record<string, string> = {}) {
  const p = new URLSearchParams();
  for (const k of ["period", "from", "to", "branch"]) if (typeof sp[k] === "string") p.set(k, sp[k] as string);
  for (const [k, v] of Object.entries(extra)) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
}
