/**
 * Builds the full analytics snapshot for one clinic and one period from a loaded dataset.
 * Pure: takes data in, returns numbers out. The dashboard, advisor, reports and alerts all use this,
 * so every screen shows the same numbers.
 */
import Decimal from "decimal.js";
import { D, div, pct } from "../money";
import type { Period, Range } from "../periods";
import {
  appointmentStats, breakEvenRevenue, channelPerformance, cohortRetention, collectionRate, enquiryFunnel, expenseSummary,
  followUpsDue, groupRevenue, growthPct, operatingMargin, revenueOf, revenueSummary, utilisation, utilisationByWeekday,
  type RevenueBasis,
} from "./metrics";
import type { ApptRow, DoctorRow, EnquiryRow, ExpenseRow, Named, ServiceRow, SpendRow, TxnRow } from "./types";

export type Dataset = {
  clinic: { id: string; name: string; currency: string; locale: string; timezone: string; dateFormat: string; revenueBasis: RevenueBasis; specialty: string; isDemo: boolean; country: string; settings: Record<string, unknown> };
  branches: Named[];
  doctors: DoctorRow[];
  services: ServiceRow[];
  channels: (Named & { kind: string })[];
  appts: ApptRow[];
  txns: TxnRow[];
  enqs: EnquiryRow[];
  expenses: ExpenseRow[];
  spends: SpendRow[];
  patientChannel: Map<string, string | null>;
  reviews: { rating: number; date: Date; responded: boolean; platform: string }[];
};

function periodCore(ds: Dataset, range: Range, now: Date) {
  const basis = ds.clinic.revenueBasis;
  const rev = revenueSummary(ds.txns, range);
  const revenue = basis === "collected" ? rev.collected : rev.billed;
  const exp = expenseSummary(ds.expenses, range);
  const appts = appointmentStats(ds.appts, range, now);
  const funnel = enquiryFunnel(ds.enqs, ds.appts, range, now);
  const util = utilisation(ds.appts, ds.doctors, range, ds.clinic.timezone, now);
  const hasRevenue = rev.count > 0;
  const hasExpenses = exp.count > 0;
  return {
    rev,
    revenue,
    exp,
    profit: hasRevenue && hasExpenses ? revenue.minus(exp.total) : null,
    margin: hasRevenue && hasExpenses ? operatingMargin(revenue, exp.total) : null,
    appts,
    funnel,
    util,
    avgRevenuePerCompleted: div(revenue, appts.completed),
    collectionRate: collectionRate(rev),
  };
}

export type Snapshot = ReturnType<typeof buildSnapshot>;

export function buildSnapshot(ds: Dataset, period: Period, now = new Date()) {
  const cur = periodCore(ds, period.current, now);
  const prev = periodCore(ds, period.previous, now);
  const basis = ds.clinic.revenueBasis;
  const tz = ds.clinic.timezone;

  const nameOf = (list: Named[], id: string) => list.find((x) => x.id === id)?.name ?? "Unassigned";

  // Services: revenue, contribution, trend
  const svcCur = groupRevenue(ds.txns, period.current, (t) => t.serviceId, basis);
  const svcPrev = groupRevenue(ds.txns, period.previous, (t) => t.serviceId, basis);
  const services = ds.services.map((s) => {
    const c = svcCur.get(s.id) ?? { revenue: new Decimal(0), count: 0 };
    const p = svcPrev.get(s.id) ?? { revenue: new Decimal(0), count: 0 };
    const directCost = s.directCost === null ? null : D(s.directCost).times(c.count);
    const appointments = ds.appts.filter((a) => a.serviceId === s.id && a.scheduledAt >= period.current.start && a.scheduledAt < period.current.end);
    return {
      id: s.id,
      name: s.name,
      category: s.category,
      revenue: c.revenue,
      transactions: c.count,
      appointments: appointments.length,
      completed: appointments.filter((a) => a.status === "COMPLETED").length,
      avgValue: div(c.revenue, c.count),
      contribution: directCost === null ? null : c.revenue.minus(directCost),
      prevRevenue: p.revenue,
      prevAppointments: ds.appts.filter((a) => a.serviceId === s.id && a.scheduledAt >= period.previous.start && a.scheduledAt < period.previous.end).length,
      growth: growthPct(c.revenue, p.revenue),
    };
  }).sort((a, b) => b.revenue.comparedTo(a.revenue));

  // Doctors: completed appts, attributed revenue, utilisation (operational, never a clinical-quality measure)
  const docRev = groupRevenue(ds.txns, period.current, (t) => t.doctorId, basis);
  const doctors = ds.doctors.map((d) => {
    const st = appointmentStats(ds.appts.filter((a) => a.doctorId === d.id), period.current, now);
    const u = utilisation(ds.appts, ds.doctors, period.current, tz, now, (x) => x.id === d.id);
    const r = docRev.get(d.id)?.revenue ?? new Decimal(0);
    return {
      id: d.id, name: d.name, branchId: d.branchId,
      completed: st.completed, attendanceRate: st.attendanceRate, missedRate: st.missedRate, avgDurationMin: st.avgDurationMin,
      revenue: r, utilisation: u.pct, availableHours: Math.round(u.available / 60), unusedHours: u.pct === null ? null : Math.max(0, Math.round((u.available - u.occupied) / 60)),
      revenuePerHour: div(r, u.available / 60),
    };
  }).sort((a, b) => b.revenue.comparedTo(a.revenue));

  // Branches
  const brRev = groupRevenue(ds.txns, period.current, (t) => t.branchId, basis);
  const brRevPrev = groupRevenue(ds.txns, period.previous, (t) => t.branchId, basis);
  const branches = ds.branches.map((b) => {
    const exp = expenseSummary(ds.expenses.filter((e) => e.branchId === b.id), period.current);
    const st = appointmentStats(ds.appts.filter((a) => a.branchId === b.id), period.current, now);
    const u = utilisation(ds.appts, ds.doctors, period.current, tz, now, (d) => d.branchId === b.id);
    const enq = ds.enqs.filter((e) => e.branchId === b.id && e.receivedAt >= period.current.start && e.receivedAt < period.current.end);
    const r = brRev.get(b.id)?.revenue ?? new Decimal(0);
    return {
      id: b.id, name: b.name, revenue: r, prevRevenue: brRevPrev.get(b.id)?.revenue ?? new Decimal(0), growth: growthPct(r, brRevPrev.get(b.id)?.revenue ?? 0),
      expenses: exp.total, profit: r.minus(exp.total), completed: st.completed, missedRate: st.missedRate, utilisation: u.pct,
      enquiries: enq.length, conversion: pct(enq.filter((e) => e.status === "BOOKED").length, enq.length),
      revenuePerHour: div(r, u.available / 60),
    };
  }).sort((a, b) => b.revenue.comparedTo(a.revenue));

  // Channels
  const chPerf = channelPerformance(ds.channels.map((c) => c.id), ds.enqs, ds.txns, ds.spends, ds.patientChannel, ds.appts, period.current, basis)
    .map((c) => ({ ...c, name: nameOf(ds.channels, c.channelId) }));
  const chPerfPrev = channelPerformance(ds.channels.map((c) => c.id), ds.enqs, ds.txns, ds.spends, ds.patientChannel, ds.appts, period.previous, basis);

  // Retention: cohort = first visits in the 180 days ending 90 days before now (each patient had a full 90-day window)
  const cohortEnd = new Date(now.getTime() - 90 * 86400000);
  const retention = cohortRetention(ds.appts, { start: new Date(cohortEnd.getTime() - 180 * 86400000), end: cohortEnd }, 90, now);
  const followUpMap = new Map(ds.services.map((s) => [s.id, s.followUpDays]));
  const followUps = followUpsDue(ds.appts, followUpMap, now);

  // Break-even (uses current period's fixed/variable split)
  const breakEven = breakEvenRevenue(cur.exp.fixed, cur.exp.variable, cur.revenue);

  // Revenue by new vs returning
  const newVsReturning = {
    newRevenue: ds.txns.filter((t) => t.isNewPatient && t.date >= period.current.start && t.date < period.current.end).reduce((a, t) => a.plus(revenueOf(t, basis)), new Decimal(0)),
    returningRevenue: ds.txns.filter((t) => !t.isNewPatient && t.date >= period.current.start && t.date < period.current.end).reduce((a, t) => a.plus(revenueOf(t, basis)), new Decimal(0)),
  };

  // Reviews
  const revs = ds.reviews.filter((r) => r.date >= period.current.start && r.date < period.current.end);
  const reviews = {
    total: ds.reviews.length,
    average: ds.reviews.length ? Math.round((ds.reviews.reduce((a, r) => a + r.rating, 0) / ds.reviews.length) * 10) / 10 : null,
    newInPeriod: revs.length,
    responseRate: pct(ds.reviews.filter((r) => r.responded).length, ds.reviews.length),
    unresponded: ds.reviews.filter((r) => !r.responded).length,
  };

  return {
    period,
    basis,
    cur,
    prev,
    revenueGrowth: growthPct(cur.revenue, prev.revenue),
    expenseGrowth: growthPct(cur.exp.total, prev.exp.total),
    services,
    doctors,
    branches,
    channels: chPerf,
    channelsPrev: chPerfPrev,
    retention,
    followUps,
    breakEven,
    newVsReturning,
    reviews,
    weekdayUtil: utilisationByWeekday(ds.appts, ds.doctors, period.current, tz, now),
  };
}
