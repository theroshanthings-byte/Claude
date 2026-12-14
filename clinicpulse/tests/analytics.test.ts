import { describe, it, expect } from "vitest";
import Decimal from "decimal.js";
import { D, div, pct, sum } from "@/lib/money";
import { netBilled, collected, outstanding, invoiceTotal, revenueSummary, collectionRate, growthPct, operatingMargin, breakEvenRevenue, appointmentStats, cohortRetention, expenseSummary, availableMinutes } from "@/lib/analytics/metrics";
import { scale, healthFromInputs } from "@/lib/analytics/health";
import { buildSnapshot, type Dataset } from "@/lib/analytics/snapshot";
import { generateRecommendations, priorityFromImpact } from "@/lib/advisor/rules";
import { detectIntent } from "@/lib/advisor/ask";
import { forecastNext30 } from "@/lib/analytics/forecast";
import { resolvePeriod } from "@/lib/periods";
import { computeAlerts, thresholdsOf, DEFAULT_THRESHOLDS } from "@/lib/alerts";
import type { ApptRow, TxnRow } from "@/lib/analytics/types";

const txn = (o: Partial<TxnRow>): TxnRow => ({ id: "t", date: new Date("2026-11-10T06:00:00Z"), gross: 0, discount: 0, tax: 0, refund: 0, paid: 0, serviceId: null, doctorId: null, branchId: null, channelId: null, patientId: null, isNewPatient: false, ...o });
const appt = (o: Partial<ApptRow>): ApptRow => ({ id: Math.random().toString(36), scheduledAt: new Date("2026-11-10T06:00:00Z"), status: "COMPLETED", wasConfirmed: true, durationMin: 20, isNewPatient: false, doctorId: null, branchId: null, serviceId: null, patientId: null, serviceAccepted: null, ...o });
const nov = { start: new Date("2026-11-01T00:00:00Z"), end: new Date("2026-12-01T00:00:00Z") };

describe("money helpers", () => {
  it("is decimal-safe", () => {
    expect(sum([0.1, 0.2]).toString()).toBe("0.3");
    expect(D("19.99").times(3).toString()).toBe("59.97");
  });
  it("returns null for zero denominators", () => {
    expect(div(10, 0)).toBeNull();
    expect(pct(5, 0)).toBeNull();
    expect(pct(1, 3)).toBeCloseTo(33.3, 1);
  });
});

describe("revenue formulas", () => {
  const t = txn({ gross: 1000, discount: 100, tax: 162, refund: 0, paid: 1062 });
  it("net billed excludes tax and subtracts discounts and refunds", () => {
    expect(netBilled(t).toString()).toBe("900");
    expect(netBilled(txn({ gross: 1000, discount: 100, refund: 200 })).toString()).toBe("700");
  });
  it("invoice total includes tax", () => expect(invoiceTotal(t).toString()).toBe("1062"));
  it("collected strips the tax share of payments", () => {
    expect(collected(t).toString()).toBe("900");
    // half paid -> half of ex-tax amount
    expect(collected(txn({ gross: 1000, discount: 0, tax: 180, paid: 590 })).toString()).toBe("500");
  });
  it("refunds reduce collected revenue", () => expect(collected(txn({ gross: 500, paid: 500, refund: 200 })).toString()).toBe("300"));
  it("outstanding is never negative", () => {
    expect(outstanding(txn({ gross: 500, paid: 300 })).toString()).toBe("200");
    expect(outstanding(txn({ gross: 500, paid: 600 })).toString()).toBe("0");
  });
  it("summary and collection rate", () => {
    const s = revenueSummary([t, txn({ gross: 1000, paid: 0 })], nov);
    expect(s.billed.toString()).toBe("1900");
    expect(s.collected.toString()).toBe("900");
    expect(s.taxes.toString()).toBe("162");
    expect(collectionRate(s)).toBeCloseTo(47.4, 1);
    expect(collectionRate(revenueSummary([], nov))).toBeNull();
  });
  it("only counts transactions inside the range", () => {
    expect(revenueSummary([txn({ gross: 100, date: new Date("2026-10-31T23:00:00Z") })], nov).count).toBe(0);
  });
});

describe("growth, margin, break-even", () => {
  it("growth % with zero base is null", () => {
    expect(growthPct(new Decimal(110), new Decimal(100))).toBeCloseTo(10, 5);
    expect(growthPct(new Decimal(100), new Decimal(0))).toBeNull();
  });
  it("margin is profit / revenue (revenue is not profit)", () => {
    expect(operatingMargin(new Decimal(1000), new Decimal(800))).toBeCloseTo(20, 5);
    expect(operatingMargin(new Decimal(0), new Decimal(800))).toBeNull();
  });
  it("break-even = fixed / contribution margin ratio", () => {
    expect(breakEvenRevenue(new Decimal(60000), new Decimal(40000), new Decimal(100000))!.toString()).toBe("100000");
    expect(breakEvenRevenue(new Decimal(1), new Decimal(100), new Decimal(100))).toBeNull();
    expect(breakEvenRevenue(new Decimal(1), new Decimal(0), new Decimal(0))).toBeNull();
  });
  it("spreads recurring fixed costs over their month", () => {
    const rent = { id: "r", date: new Date("2026-11-01T00:00:00Z"), amount: 30000, paidAmount: 30000, category: "rent", isFixed: true, isRecurring: true, branchId: null };
    const half = { start: new Date("2026-11-01T00:00:00Z"), end: new Date("2026-11-16T00:00:00Z") };
    const e = expenseSummary([rent], half);
    expect(e.total.toString()).toBe("15000");
    expect(e.paid.toString()).toBe("30000"); // cash view keeps the actual payment
    expect(expenseSummary([rent], nov).total.toString()).toBe("30000");
    expect(expenseSummary([{ ...rent, isRecurring: false }], half).total.toString()).toBe("30000");
  });
  it("expense summary splits fixed and variable", () => {
    const e = expenseSummary([
      { id: "1", date: new Date("2026-11-02"), amount: 100, paidAmount: 100, category: "rent", isFixed: true, isRecurring: false, branchId: null },
      { id: "2", date: new Date("2026-11-03"), amount: 50, paidAmount: 20, category: "consumables", isFixed: false, isRecurring: false, branchId: null },
    ], nov);
    expect(e.total.toString()).toBe("150");
    expect(e.fixed.toString()).toBe("100");
    expect(e.variable.toString()).toBe("50");
    expect(e.unpaid.toString()).toBe("30");
  });
});

describe("appointments and retention", () => {
  const now = new Date("2026-12-15T00:00:00Z");
  it("missed rate uses confirmed appointments only", () => {
    const s = appointmentStats([appt({}), appt({ status: "NO_SHOW" }), appt({ status: "NO_SHOW", wasConfirmed: false }), appt({ status: "CANCELLED", wasConfirmed: false })], nov, now);
    expect(s.missedRate).toBe(50);
    expect(s.cancellationRate).toBe(25);
    expect(appointmentStats([], nov, now).missedRate).toBeNull();
  });
  it("cohort retention needs a minimum cohort", () => {
    const rows: ApptRow[] = [];
    for (let i = 0; i < 10; i++) {
      rows.push(appt({ patientId: "p" + i, scheduledAt: new Date("2026-08-05T06:00:00Z") }));
      if (i < 4) rows.push(appt({ patientId: "p" + i, scheduledAt: new Date("2026-09-01T06:00:00Z") }));
    }
    const aug = { start: new Date("2026-08-01T00:00:00Z"), end: new Date("2026-09-01T00:00:00Z") };
    expect(cohortRetention(rows, aug, 90, now).rate).toBe(40);
    expect(cohortRetention(rows.slice(0, 6), aug, 90, now).rate).toBeNull();
  });
  it("available minutes respect the clinic timezone and stop at now", () => {
    // Monday 09:00-13:00 IST = 240 min; one Monday in range
    const range = { start: new Date("2026-11-02T00:00:00+05:30"), end: new Date("2026-11-03T00:00:00+05:30") };
    expect(availableMinutes({ "1": [[540, 780]] }, range, "Asia/Kolkata", now)).toBe(240);
    expect(availableMinutes({ "1": [[540, 780]] }, range, "Asia/Kolkata", new Date("2026-11-02T11:00:00+05:30"))).toBe(120);
  });
});

describe("health score", () => {
  it("scales linearly and clamps", () => {
    expect(scale(15, 0, 30)).toBe(10);
    expect(scale(-5, 0, 30)).toBe(0);
    expect(scale(99, 0, 30)).toBe(20);
    expect(scale(null, 0, 30)).toBeNull();
  });
  it("needs at least 3 categories and rescales", () => {
    expect(healthFromInputs({ margin: 30, conversion: 70, retention: null, utilisation: null, growth: null }).score).toBeNull();
    expect(healthFromInputs({ margin: 30, conversion: 70, retention: 50, utilisation: null, growth: null }).score).toBe(100);
    expect(healthFromInputs({ margin: 15, conversion: 45, retention: 30, utilisation: 57.5, growth: 0 }).score).toBe(50);
  });
});

const empty = (): Dataset => ({
  clinic: { id: "c", name: "Empty", currency: "INR", locale: "en-IN", timezone: "Asia/Kolkata", dateFormat: "DD/MM/YYYY", revenueBasis: "collected", specialty: "general", isDemo: false, country: "IN", settings: {} },
  branches: [], doctors: [], services: [], channels: [], appts: [], txns: [], enqs: [], expenses: [], spends: [], patientChannel: new Map(), reviews: [],
});

describe("advisor and alerts on empty data", () => {
  const now = new Date("2026-12-15T06:00:00Z");
  it("an empty clinic produces no recommendations, no health score and no alerts", () => {
    const snap = buildSnapshot(empty(), resolvePeriod("month", "Asia/Kolkata", now), now);
    expect(generateRecommendations(snap, { money: (v) => String(v) })).toEqual([]);
    expect(computeAlerts(empty(), DEFAULT_THRESHOLDS, now)).toEqual([]);
    expect(snap.cur.margin).toBeNull();
    expect(snap.cur.profit).toBeNull();
  });
  it("a clinic with doctors' hours but no appointments gets no utilisation advice", () => {
    const ds = empty();
    ds.doctors = [{ id: "d1", name: "Dr. A", branchId: null, schedule: { "1": [[540, 1020]], "2": [[540, 1020]], "3": [[540, 1020]] } }];
    const snap = buildSnapshot(ds, resolvePeriod("month", "Asia/Kolkata", now), now);
    expect(snap.cur.util.pct).toBeNull();
    expect(snap.weekdayUtil.every((w) => w.pct === null)).toBe(true);
    expect(generateRecommendations(snap, { money: (v) => String(v) })).toEqual([]);
  });
  it("priority follows impact share of revenue", () => {
    expect(priorityFromImpact(new Decimal(10000), new Decimal(100000))).toBe("CRITICAL");
    expect(priorityFromImpact(new Decimal(5000), new Decimal(100000))).toBe("HIGH");
    expect(priorityFromImpact(new Decimal(2000), new Decimal(100000))).toBe("MEDIUM");
    expect(priorityFromImpact(new Decimal(100), new Decimal(100000))).toBe("LOW");
    expect(priorityFromImpact(null, new Decimal(100000), "MEDIUM")).toBe("MEDIUM");
  });
  it("clinical questions are refused", () => {
    expect(detectIntent("What dose of amoxicillin should I prescribe?")).toBe("clinical");
    expect(detectIntent("Why did revenue drop?")).not.toBe("clinical");
  });
  it("alert thresholds fall back to defaults for bad values", () => {
    expect(thresholdsOf({ alerts: { missedRatePct: 20, utilisationPct: "x" } })).toEqual({ ...DEFAULT_THRESHOLDS, missedRatePct: 20 });
    expect(thresholdsOf(null)).toEqual(DEFAULT_THRESHOLDS);
  });
  it("raises a missed-appointment alert above the threshold", () => {
    const ds = empty();
    ds.appts = Array.from({ length: 10 }, (_, i) => appt({ scheduledAt: new Date(now.getTime() - (i + 1) * 86400000), status: i < 3 ? "NO_SHOW" : "COMPLETED" }));
    const keys = computeAlerts(ds, DEFAULT_THRESHOLDS, now).map((a) => a.key.split(":")[0]);
    expect(keys).toContain("missed");
  });
});

describe("forecast", () => {
  it("needs two months of history", () => expect(forecastNext30([new Decimal(100)], new Decimal(0))).toBeNull());
  it("orders scenarios and respects the booked floor", () => {
    const f = forecastNext30([new Decimal(100000), new Decimal(110000), new Decimal(105000)], new Decimal(0))!;
    expect(f.conservative.lte(f.expected) && f.expected.lte(f.optimistic)).toBe(true);
    const g = forecastNext30([new Decimal(1000), new Decimal(1000)], new Decimal(5000))!;
    expect(g.expected.toString()).toBe("5000");
    expect(g.conservative.gte(5000)).toBe(true);
  });
});
