/**
 * ClinicPulse analytics engine - pure functions, no I/O.
 * Every formula here is documented in docs/METRICS.md and covered by tests/analytics.test.ts.
 * All money uses decimal.js. Percentages are rounded to 1 dp for display only.
 * Zero denominators return null ("Not enough data") instead of 0 or Infinity.
 */
import Decimal from "decimal.js";
import { D, div, pct, sum } from "../money";
import { inRange, type Range } from "../periods";
import { zonedParts } from "../locale";
import type { ApptRow, DoctorRow, EnquiryRow, ExpenseRow, SpendRow, TxnRow, WeeklySchedule } from "./types";

export type RevenueBasis = "collected" | "billed";

// ---------- Revenue ----------

/** Net billed revenue (ex-tax) = gross - discount - refund. */
export function netBilled(t: TxnRow): Decimal {
  return D(t.gross).minus(D(t.discount)).minus(D(t.refund));
}

/** Invoice total = gross - discount + tax. */
export function invoiceTotal(t: TxnRow): Decimal {
  return D(t.gross).minus(D(t.discount)).plus(D(t.tax));
}

/**
 * Collected revenue (ex-tax): the share of the payment that is not tax, less refunds.
 * collected = paid * (gross - discount) / invoiceTotal - refund
 */
export function collected(t: TxnRow): Decimal {
  const total = invoiceTotal(t);
  if (total.isZero()) return new Decimal(0).minus(D(t.refund));
  return D(t.paid).times(D(t.gross).minus(D(t.discount))).div(total).minus(D(t.refund)).toDecimalPlaces(2);
}

/** Outstanding = invoice total - paid (never negative). */
export function outstanding(t: TxnRow): Decimal {
  return Decimal.max(0, invoiceTotal(t).minus(D(t.paid)));
}

export function revenueOf(t: TxnRow, basis: RevenueBasis) {
  return basis === "collected" ? collected(t) : netBilled(t);
}

export type RevenueSummary = {
  gross: Decimal;
  discounts: Decimal;
  refunds: Decimal;
  taxes: Decimal;
  billed: Decimal; // net billed ex-tax
  collected: Decimal;
  outstanding: Decimal;
  count: number;
};

export function revenueSummary(txns: TxnRow[], range?: Range): RevenueSummary {
  const rows = range ? txns.filter((t) => inRange(t.date, range)) : txns;
  return {
    gross: sum(rows.map((t) => t.gross)),
    discounts: sum(rows.map((t) => t.discount)),
    refunds: sum(rows.map((t) => t.refund)),
    taxes: sum(rows.map((t) => t.tax)),
    billed: sum(rows.map(netBilled)),
    collected: sum(rows.map(collected)),
    outstanding: sum(rows.map(outstanding)),
    count: rows.length,
  };
}

/** Collection rate = collected / net billed * 100 */
export function collectionRate(s: RevenueSummary) {
  return pct(s.collected, s.billed);
}

export function groupRevenue(txns: TxnRow[], range: Range, key: (t: TxnRow) => string | null, basis: RevenueBasis) {
  const map = new Map<string, { revenue: Decimal; count: number }>();
  for (const t of txns) {
    if (!inRange(t.date, range)) continue;
    const k = key(t) ?? "unknown";
    const cur = map.get(k) ?? { revenue: new Decimal(0), count: 0 };
    cur.revenue = cur.revenue.plus(revenueOf(t, basis));
    cur.count += 1;
    map.set(k, cur);
  }
  return map;
}

/** Growth % = (current - previous) / previous * 100; null when previous is zero. */
export function growthPct(current: Decimal | number, previous: Decimal | number): number | null {
  const p = D(previous);
  if (p.isZero()) return null;
  return D(current).minus(p).div(p).times(100).toDecimalPlaces(1).toNumber();
}

// ---------- Expenses & profit ----------

/**
 * Share of an expense that belongs to a range (accrual view).
 * Recurring monthly FIXED costs (rent, salaries, subscriptions) are spread evenly over the month that
 * starts on their posting date, so part-month periods are not distorted by costs posted on the 1st.
 * Everything else counts in full on its date.
 */
export function allocatedExpense(e: ExpenseRow, range: Range): Decimal {
  if (!(e.isFixed && e.isRecurring)) return inRange(e.date, range) ? D(e.amount) : new Decimal(0);
  const mid = new Date(e.date.getTime() + 12 * 3600000);
  const days = new Date(Date.UTC(mid.getUTCFullYear(), mid.getUTCMonth() + 1, 0)).getUTCDate();
  const start = e.date.getTime();
  const end = start + days * 86400000;
  const overlap = Math.min(end, range.end.getTime()) - Math.max(start, range.start.getTime());
  if (overlap <= 0) return new Decimal(0);
  return D(e.amount).times(overlap).div(end - start).toDecimalPlaces(2);
}

export function expenseSummary(expenses: ExpenseRow[], range: Range) {
  const posted = expenses.filter((e) => inRange(e.date, range)); // cash view: what was billed/paid in the range
  const alloc = expenses.map((e) => ({ e, a: allocatedExpense(e, range) })).filter((x) => !x.a.isZero());
  const byCategory = new Map<string, Decimal>();
  for (const { e, a } of alloc) byCategory.set(e.category, (byCategory.get(e.category) ?? new Decimal(0)).plus(a));
  return {
    total: sum(alloc.map((x) => x.a)),
    paid: sum(posted.map((e) => e.paidAmount)),
    unpaid: sum(posted.map((e) => Decimal.max(0, D(e.amount).minus(D(e.paidAmount))))),
    fixed: sum(alloc.filter((x) => x.e.isFixed).map((x) => x.a)),
    variable: sum(alloc.filter((x) => !x.e.isFixed).map((x) => x.a)),
    recurring: sum(alloc.filter((x) => x.e.isRecurring).map((x) => x.a)),
    byCategory,
    count: alloc.length,
  };
}

/** Operating profit = recognised revenue - operating expenses. */
export function operatingProfit(revenue: Decimal, expenses: Decimal) {
  return revenue.minus(expenses);
}

/** Operating margin % = operating profit / recognised revenue * 100 */
export function operatingMargin(revenue: Decimal, expenses: Decimal) {
  return pct(revenue.minus(expenses), revenue);
}

/**
 * Break-even revenue = fixed costs / contribution margin ratio,
 * where contribution margin ratio = (revenue - variable costs) / revenue.
 * Returns null when revenue is zero or variable costs >= revenue.
 */
export function breakEvenRevenue(fixedCosts: Decimal, variableCosts: Decimal, revenue: Decimal): Decimal | null {
  if (revenue.isZero()) return null;
  const cmRatio = revenue.minus(variableCosts).div(revenue);
  if (cmRatio.lte(0)) return null;
  return fixedCosts.div(cmRatio).toDecimalPlaces(2);
}

// ---------- Enquiries / funnel ----------

export function enquiryFunnel(enqs: EnquiryRow[], appts: ApptRow[], range: Range, now = new Date()) {
  const rows = enqs.filter((e) => inRange(e.receivedAt, range));
  const total = rows.length;
  const contacted = rows.filter((e) => e.contactedAt || e.status === "BOOKED").length;
  const booked = rows.filter((e) => e.status === "BOOKED").length;
  const lost = rows.filter((e) => e.status === "LOST").length;
  const open = rows.filter((e) => e.status === "NEW" || e.status === "CONTACTED").length;
  const hours = rows
    .filter((e) => e.bookedAt)
    .map((e) => (e.bookedAt!.getTime() - e.receivedAt.getTime()) / 3600000);
  const reasons = new Map<string, number>();
  for (const e of rows) if (e.status === "LOST") reasons.set(e.lostReason || "Not recorded", (reasons.get(e.lostReason || "Not recorded") ?? 0) + 1);

  const inAppts = appts.filter((a) => inRange(a.scheduledAt, range) && a.scheduledAt < now);
  const confirmed = inAppts.filter((a) => a.wasConfirmed).length;
  const attended = inAppts.filter((a) => a.wasConfirmed && a.status === "COMPLETED").length;
  const completed = inAppts.filter((a) => a.status === "COMPLETED").length;
  const offered = inAppts.filter((a) => a.status === "COMPLETED" && a.serviceAccepted !== null);
  const accepted = offered.filter((a) => a.serviceAccepted).length;

  return {
    total,
    contacted,
    booked,
    lost,
    open,
    /** Enquiry-to-booking % = booked enquiries / total enquiries * 100 */
    enquiryToBooking: pct(booked, total),
    avgHoursToBooking: hours.length ? Math.round((hours.reduce((a, b) => a + b, 0) / hours.length) * 10) / 10 : null,
    lostReasons: [...reasons.entries()].sort((a, b) => b[1] - a[1]),
    appointments: { confirmed, attended, completed },
    /** Booking-to-attendance % = attended confirmed appointments / confirmed appointments * 100 */
    bookingToAttendance: pct(attended, confirmed),
    /** Consultation-to-service % = accepted / completed consultations where a service was offered */
    consultationToService: pct(accepted, offered.length),
  };
}

// ---------- Appointments & capacity ----------

export function appointmentStats(appts: ApptRow[], range: Range, now = new Date()) {
  const rows = appts.filter((a) => inRange(a.scheduledAt, range));
  const past = rows.filter((a) => a.scheduledAt < now);
  const booked = rows.length; // every appointment record started as a booking
  const cancelled = rows.filter((a) => a.status === "CANCELLED").length;
  const completed = rows.filter((a) => a.status === "COMPLETED").length;
  const noShow = rows.filter((a) => a.status === "NO_SHOW").length;
  const confirmedPast = past.filter((a) => a.wasConfirmed);
  const attended = confirmedPast.filter((a) => a.status === "COMPLETED").length;
  const missedConfirmed = confirmedPast.filter((a) => a.status === "NO_SHOW").length;
  const upcoming = rows.filter((a) => a.scheduledAt >= now && (a.status === "BOOKED" || a.status === "CONFIRMED")).length;
  const completedRows = rows.filter((a) => a.status === "COMPLETED");
  return {
    booked,
    completed,
    cancelled,
    noShow,
    upcoming,
    newPatients: completedRows.filter((a) => a.isNewPatient).length,
    returningPatients: completedRows.filter((a) => !a.isNewPatient).length,
    /** Attendance % = attended confirmed appts / confirmed appts * 100 */
    attendanceRate: pct(attended, confirmedPast.length),
    /** Cancellation % = cancelled / booked * 100 */
    cancellationRate: pct(cancelled, booked),
    /** Missed % = no-shows among confirmed / confirmed * 100 */
    missedRate: pct(missedConfirmed, confirmedPast.length),
    avgDurationMin: completedRows.length ? Math.round(completedRows.reduce((a, b) => a + b.durationMin, 0) / completedRows.length) : null,
  };
}

/** Minutes a schedule makes available between [start, min(end, now)), in the clinic's timezone. */
export function availableMinutes(schedule: WeeklySchedule, range: Range, tz: string, now = new Date()): number {
  const end = new Date(Math.min(range.end.getTime(), now.getTime()));
  let total = 0;
  // iterate day by day (noon anchor avoids DST edge issues)
  for (let t = range.start.getTime() + 12 * 3600000; t < end.getTime() + 12 * 3600000; t += 86400000) {
    const day = new Date(t);
    if (day.getTime() - 12 * 3600000 >= end.getTime()) break;
    const wd = zonedParts(day, tz).weekday;
    // Only count working time that has already passed on a partially elapsed day.
    const cutoff = (end.getTime() - (day.getTime() - 12 * 3600000)) / 60000;
    for (const [s, e] of schedule[String(wd)] ?? []) total += Math.max(0, Math.min(e, cutoff) - s);
  }
  return total;
}

/**
 * Appointment utilisation % = occupied minutes / available minutes * 100.
 * Occupied minutes = duration of COMPLETED appointments (time actually used with patients).
 * Available minutes come from each doctor's configured working hours (past part of the range only).
 */
/** True when any appointment (any status) was recorded in the elapsed part of the range. Without records, utilisation is unknown, not 0%. */
export function hasAppointmentRecords(appts: ApptRow[], range: Range, now = new Date()) {
  return appts.some((a) => inRange(a.scheduledAt, range) && a.scheduledAt < now);
}

export function utilisation(appts: ApptRow[], doctors: DoctorRow[], range: Range, tz: string, now = new Date(), filter?: (d: DoctorRow) => boolean) {
  const known = hasAppointmentRecords(appts, range, now);
  const docs = filter ? doctors.filter(filter) : doctors;
  const ids = new Set(docs.map((d) => d.id));
  const available = docs.reduce((acc, d) => acc + availableMinutes(d.schedule, range, tz, now), 0);
  const occupied = appts
    .filter((a) => a.status === "COMPLETED" && a.doctorId && ids.has(a.doctorId) && inRange(a.scheduledAt, range) && a.scheduledAt < now)
    .reduce((acc, a) => acc + a.durationMin, 0);
  return { available, occupied, pct: known ? pct(occupied, available) : null };
}

/** Utilisation by weekday (0=Sun) across all doctors. */
export function utilisationByWeekday(appts: ApptRow[], doctors: DoctorRow[], range: Range, tz: string, now = new Date()) {
  const out: { weekday: number; available: number; occupied: number; pct: number | null }[] = [];
  const known = hasAppointmentRecords(appts, range, now);
  for (let wd = 0; wd < 7; wd++) {
    let available = 0;
    const end = new Date(Math.min(range.end.getTime(), now.getTime()));
    for (let t = range.start.getTime() + 12 * 3600000; t - 12 * 3600000 < end.getTime(); t += 86400000) {
      if (zonedParts(new Date(t), tz).weekday !== wd) continue;
      const cutoff = (end.getTime() - (t - 12 * 3600000)) / 60000; // partially elapsed day
      for (const d of doctors) for (const [s, e] of d.schedule[String(wd)] ?? []) available += Math.max(0, Math.min(e, cutoff) - s);
    }
    const occupied = appts
      .filter((a) => a.status === "COMPLETED" && inRange(a.scheduledAt, range) && a.scheduledAt < now && zonedParts(a.scheduledAt, tz).weekday === wd)
      .reduce((acc, a) => acc + a.durationMin, 0);
    out.push({ weekday: wd, available, occupied, pct: known ? pct(occupied, available) : null });
  }
  return out;
}

/** Demand by hour of day (completed + booked, excl. cancelled), for peak/low period analysis. */
export function demandByHour(appts: ApptRow[], range: Range, tz: string) {
  const counts = new Array(24).fill(0) as number[];
  for (const a of appts) {
    if (!inRange(a.scheduledAt, range) || a.status === "CANCELLED") continue;
    counts[zonedParts(a.scheduledAt, tz).hour] += 1;
  }
  return counts;
}

// ---------- Marketing / acquisition ----------

/** Spend overlapping the range, pro-rated by days of overlap. */
export function spendInRange(spends: SpendRow[], range: Range): Map<string, Decimal> {
  const out = new Map<string, Decimal>();
  for (const s of spends) {
    const len = s.periodEnd.getTime() - s.periodStart.getTime();
    if (len <= 0) continue;
    const overlap = Math.min(s.periodEnd.getTime(), range.end.getTime()) - Math.max(s.periodStart.getTime(), range.start.getTime());
    if (overlap <= 0) continue;
    const share = D(s.amount).times(overlap).div(len);
    out.set(s.channelId, (out.get(s.channelId) ?? new Decimal(0)).plus(share));
  }
  return out;
}

export type ChannelPerf = {
  channelId: string;
  enquiries: number;
  booked: number;
  completedAppointments: number;
  newPatients: number;
  revenue: Decimal;
  spend: Decimal;
  costPerEnquiry: Decimal | null;
  costPerPatient: Decimal | null;
  conversion: number | null; // enquiry -> booking
  revenueToSpend: number | null; // revenue / spend (NOT profit ROI)
};

/**
 * Channel performance. New patients and revenue are attributed to the patient's acquisition channel
 * (first-touch attribution, recorded on the transaction).
 */
export function channelPerformance(
  channelIds: string[],
  enqs: EnquiryRow[],
  txns: TxnRow[],
  spends: SpendRow[],
  patientChannel: Map<string, string | null>,
  appts: ApptRow[],
  range: Range,
  basis: RevenueBasis,
): ChannelPerf[] {
  const spend = spendInRange(spends, range);
  return channelIds.map((cid) => {
    const e = enqs.filter((x) => x.channelId === cid && inRange(x.receivedAt, range));
    const booked = e.filter((x) => x.status === "BOOKED").length;
    const chAppts = appts.filter((a) => a.patientId && patientChannel.get(a.patientId) === cid && inRange(a.scheduledAt, range));
    const completedAppointments = chAppts.filter((a) => a.status === "COMPLETED").length;
    const newPatients = chAppts.filter((a) => a.status === "COMPLETED" && a.isNewPatient).length;
    const revenue = sum(txns.filter((t) => t.channelId === cid && inRange(t.date, range)).map((t) => revenueOf(t, basis)));
    const sp = spend.get(cid) ?? new Decimal(0);
    const r2s = div(revenue, sp);
    return {
      channelId: cid,
      enquiries: e.length,
      booked,
      completedAppointments,
      newPatients,
      revenue,
      spend: sp,
      costPerEnquiry: sp.isZero() ? null : div(sp, e.length),
      costPerPatient: sp.isZero() ? null : div(sp, newPatients),
      conversion: pct(booked, e.length),
      revenueToSpend: r2s === null ? null : r2s.toDecimalPlaces(2).toNumber(),
    };
  });
}

// ---------- Retention ----------

/**
 * Cohort retention ("90-day return rate"):
 * Cohort = patients whose FIRST completed visit falls inside the cohort window.
 * Retained = cohort patients with another completed visit within `windowDays` after that first visit.
 * Only patients whose first visit is at least `windowDays` before `now` are eligible, so every patient
 * in the cohort has had the full window to return. Returns null if fewer than `minCohort` patients.
 */
export function cohortRetention(appts: ApptRow[], cohortRange: Range, windowDays = 90, now = new Date(), minCohort = 10) {
  const byPatient = new Map<string, Date[]>();
  for (const a of appts) {
    if (a.status !== "COMPLETED" || !a.patientId) continue;
    const list = byPatient.get(a.patientId) ?? [];
    list.push(a.scheduledAt);
    byPatient.set(a.patientId, list);
  }
  const cutoff = new Date(now.getTime() - windowDays * 86400000);
  let cohort = 0;
  let retained = 0;
  for (const visits of byPatient.values()) {
    visits.sort((a, b) => a.getTime() - b.getTime());
    const first = visits[0];
    if (!inRange(first, cohortRange) || first > cutoff) continue;
    cohort += 1;
    const limit = first.getTime() + windowDays * 86400000;
    if (visits.slice(1).some((v) => v.getTime() <= limit)) retained += 1;
  }
  return { cohort, retained, rate: cohort >= minCohort ? pct(retained, cohort) : null, windowDays };
}

/** Patients whose clinic-configured follow-up interval has passed with no later visit. */
export function followUpsDue(
  appts: ApptRow[],
  followUpDays: Map<string, number | null>,
  now = new Date(),
  graceDays = 14,
) {
  const lastVisit = new Map<string, ApptRow>();
  const hasFuture = new Set<string>();
  for (const a of appts) {
    if (!a.patientId) continue;
    if (a.scheduledAt >= now && (a.status === "BOOKED" || a.status === "CONFIRMED")) hasFuture.add(a.patientId);
    if (a.status !== "COMPLETED") continue;
    const cur = lastVisit.get(a.patientId);
    if (!cur || cur.scheduledAt < a.scheduledAt) lastVisit.set(a.patientId, a);
  }
  const due: { patientId: string; serviceId: string; lastVisit: Date; dueDate: Date; daysOverdue: number }[] = [];
  for (const [pid, a] of lastVisit) {
    if (hasFuture.has(pid) || !a.serviceId) continue;
    const fu = followUpDays.get(a.serviceId);
    if (!fu) continue;
    const dueDate = new Date(a.scheduledAt.getTime() + fu * 86400000);
    const overdue = Math.floor((now.getTime() - dueDate.getTime()) / 86400000);
    if (overdue >= graceDays) due.push({ patientId: pid, serviceId: a.serviceId, lastVisit: a.scheduledAt, dueDate, daysOverdue: overdue });
  }
  return due.sort((a, b) => b.daysOverdue - a.daysOverdue);
}

// ---------- Monthly series ----------

export function monthKey(d: Date, tz: string) {
  const p = zonedParts(d, tz);
  return `${p.year}-${String(p.month).padStart(2, "0")}`;
}

export function monthlySeries(txns: TxnRow[], expenses: ExpenseRow[], tz: string, months: string[]) {
  return months.map((m) => {
    const t = txns.filter((x) => monthKey(x.date, tz) === m);
    const e = expenses.filter((x) => monthKey(x.date, tz) === m);
    const billed = sum(t.map(netBilled));
    const coll = sum(t.map(collected));
    const exp = sum(e.map((x) => x.amount));
    return { month: m, billed, collected: coll, expenses: exp, profit: coll.minus(exp) };
  });
}

export function lastNMonths(now: Date, tz: string, n: number) {
  const p = zonedParts(now, tz);
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const idx = p.year * 12 + (p.month - 1) - i;
    out.push(`${Math.floor(idx / 12)}-${String((idx % 12) + 1).padStart(2, "0")}`);
  }
  return out;
}
