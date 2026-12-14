/**
 * Synthetic demo data for "Evergreen Multispecialty Clinic".
 * EVERYTHING here is fictional: patient records are business identifiers only (P-0001...),
 * doctor and competitor names are invented, and all numbers are generated.
 * Deterministic (seeded PRNG) so metrics are reproducible; dates are relative to "now".
 */
import { randomUUID as uuid } from "crypto";
const randomUUID = (): string => uuid();
import type { PrismaClient, AppointmentStatus, EnquiryStatus } from "@prisma/client";
import Decimal from "decimal.js";
import { zonedParts, zonedTimeToUtc } from "../locale";

const TZ = "Asia/Kolkata";

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Sched = Record<string, [number, number][]>;
const H = (h: number, m = 0) => h * 60 + m;

export const DEMO_EMAIL = "demo@clinicpulse.app";
export const DEMO_PASSWORD = "Evergreen2026";

export async function seedDemoClinic(db: PrismaClient, organisationId: string, now = new Date()) {
  const r = rng(20261208);
  const pick = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)];
  const weighted = <T,>(items: [T, number][]) => {
    const total = items.reduce((a, [, w]) => a + w, 0);
    let x = r() * total;
    for (const [v, w] of items) { if ((x -= w) <= 0) return v; }
    return items[items.length - 1][0];
  };

  const clinicId = randomUUID();
  await db.clinic.create({
    data: {
      id: clinicId, organisationId, name: "Evergreen Multispecialty Clinic", specialty: "multispecialty", country: "IN", currency: "INR", locale: "en-IN",
      timezone: TZ, dateFormat: "DD/MM/YYYY", taxRatePct: 0, revenueBasis: "collected", isDemo: true,
      settings: { alerts: { revenueDropPct: 10, cancellationRatePct: 12, utilisationMinPct: 50, outstandingPct: 8 } },
    },
  });

  // Branches
  const branchHours = { "1": [[H(9), H(13)], [H(16), H(20)]], "2": [[H(9), H(13)], [H(16), H(20)]], "3": [[H(9), H(13)], [H(16), H(20)]], "4": [[H(9), H(13)], [H(16), H(20)]], "5": [[H(9), H(13)], [H(16), H(20)]], "6": [[H(9), H(14)]] };
  const b1 = randomUUID(), b2 = randomUUID();
  await db.branch.createMany({ data: [
    { id: b1, clinicId, name: "Indiranagar", city: "Bengaluru", hours: branchHours },
    { id: b2, clinicId, name: "Whitefield", city: "Bengaluru", hours: branchHours },
  ] });

  // Doctors (fictional) - visiting-consultant style schedules
  const docs: { id: string; name: string; specialty: string; branchId: string; schedule: Sched }[] = [
    { id: randomUUID(), name: "Dr. Ananya Rao", specialty: "General Medicine", branchId: b1, schedule: { "1": [[H(9), H(12)]], "4": [[H(9), H(12)]], "6": [[H(10), H(12)]] } },
    { id: randomUUID(), name: "Dr. Vikram Mehta", specialty: "Orthopaedics", branchId: b1, schedule: { "1": [[H(17), H(19)]], "5": [[H(17), H(19)]] } },
    { id: randomUUID(), name: "Dr. Priya Nair", specialty: "Dermatology", branchId: b2, schedule: { "2": [[H(10), H(12)]], "6": [[H(10), H(13)]] } },
    { id: randomUUID(), name: "Dr. Arjun Iyer", specialty: "Dentistry", branchId: b2, schedule: { "1": [[H(16), H(18)]], "3": [[H(16), H(18)]], "5": [[H(16), H(18)]] } },
  ];
  await db.doctor.createMany({ data: docs.map((d) => ({ ...d, clinicId })) });

  // Services (fictional prices, INR)
  const svc = [
    { key: "gp", name: "General Consultation", category: "Consultation", price: "700", directCost: "60", durationMin: 30, followUpDays: null, doc: 0 },
    { key: "hc", name: "Preventive Health Check", category: "Diagnostics", price: "3800", directCost: "1400", durationMin: 60, followUpDays: 365, doc: 0 },
    { key: "ortho", name: "Orthopaedic Consultation", category: "Consultation", price: "1200", directCost: "80", durationMin: 30, followUpDays: 42, doc: 1 },
    { key: "physio", name: "Physiotherapy Session", category: "Therapy", price: "1000", directCost: "120", durationMin: 45, followUpDays: 14, doc: 1 },
    { key: "derm", name: "Dermatology Consultation", category: "Consultation", price: "1100", directCost: "70", durationMin: 30, followUpDays: 60, doc: 2 },
    { key: "peel", name: "Chemical Peel", category: "Aesthetic procedure", price: "4200", directCost: "900", durationMin: 60, followUpDays: 30, doc: 2 },
    { key: "clean", name: "Dental Cleaning", category: "Dental", price: "1800", directCost: "250", durationMin: 45, followUpDays: 180, doc: 3 },
    { key: "rct", name: "Root Canal Treatment", category: "Dental", price: "8500", directCost: "1800", durationMin: 90, followUpDays: 14, doc: 3 },
  ].map((s) => ({ ...s, id: randomUUID() }));
  await db.service.createMany({ data: svc.map((s) => ({ id: s.id, clinicId, name: s.name, category: s.category, price: s.price, directCost: s.directCost, durationMin: s.durationMin, followUpDays: s.followUpDays })) });

  // Acquisition channels
  const chDefs: [string, string, number][] = [
    ["Google Search", "google_search", 14], ["Google Maps", "google_maps", 18], ["Website", "website", 8], ["Instagram", "instagram", 10],
    ["Facebook", "facebook", 5], ["Referral", "referral", 14], ["Walk-in", "walk_in", 12], ["Existing patient", "existing", 4],
    ["Google Ads", "online_ads", 12], ["Newspaper insert", "offline_ads", 3],
  ];
  const ch = chDefs.map(([name, kind, w]) => ({ id: randomUUID(), name, kind, w }));
  await db.channel.createMany({ data: ch.map((c) => ({ id: c.id, clinicId, name: c.name, kind: c.kind })) });
  const chByName = Object.fromEntries(ch.map((c) => [c.name, c]));

  // ---- time helpers ----
  const today = zonedParts(now, TZ);
  const dayStart = (offsetDays: number) => {
    const base = zonedTimeToUtc(today.year, today.month, today.day, 0, 0, TZ).getTime();
    return new Date(base + offsetDays * 86400000);
  };
  const HISTORY = 182;
  // growth + seasonality weight for a day offset (negative = past)
  const dayWeight = (off: number) => {
    const t = (off + HISTORY) / HISTORY; // 0..1
    const season = 1 + 0.12 * Math.sin((t * Math.PI * 2) + 1.2);
    return (0.7 + 0.5 * t) * season;
  };
  const pickPastOffset = (minOff = -HISTORY, maxOff = -1) => {
    // rejection sampling by growth weight
    for (;;) {
      const off = minOff + Math.floor(r() * (maxOff - minOff + 1));
      if (r() * 1.4 < dayWeight(off)) return off;
    }
  };
  const occupied = new Map<string, [number, number][]>();
  /** Find a slot for a doctor on or after offset (Tue/Wed are deliberately quieter). */
  const slotFor = (doc: (typeof docs)[number], off: number, duration: number) => {
    for (let k = 0; k < 21; k++) {
      const d = dayStart(off + k);
      if (off < 0 && off + k >= 0) return null;
      const wd = zonedParts(new Date(d.getTime() + 12 * 3600000), TZ).weekday;
      const sessions = doc.schedule[String(wd)];
      if (!sessions) continue;
      if ((wd === 2 || wd === 3) && r() < 0.55) continue;
      const dayKey = `${doc.id}:${off + k}`;
      const busy = occupied.get(dayKey) ?? [];
      for (let attempt = 0; attempt < 8; attempt++) {
        const [s, e] = pick(sessions);
        if (e - s < duration) continue;
        const steps = Math.floor((e - s - duration) / 15) + 1;
        const startMin = s + 15 * Math.floor(r() * steps);
        if (busy.some(([bs, be]) => startMin < be && startMin + duration > bs)) continue;
        busy.push([startMin, startMin + duration]);
        occupied.set(dayKey, busy);
        const p = zonedParts(new Date(d.getTime() + 12 * 3600000), TZ);
        return zonedTimeToUtc(p.year, p.month, p.day, Math.floor(startMin / 60), startMin % 60, TZ);
      }
    }
    return null;
  };

  // ---- patients (300) ----
  type P = { id: string; code: string; channelId: string; firstOff: number; doc: number };
  const patients: P[] = [];
  for (let i = 0; i < 300; i++) {
    const c = weighted(ch.map((x) => [x, x.w] as [typeof x, number]));
    const doc = weighted<number>([[0, 34], [1, 22], [2, 22], [3, 22]]);
    patients.push({ id: randomUUID(), code: `P-${String(i + 1).padStart(4, "0")}`, channelId: c.id, firstOff: pickPastOffset(-HISTORY, -2), doc });
  }

  // ---- appointments (500 total: 300 first visits + repeat visits + upcoming) ----
  type A = { id: string; patientId: string; doctorId: string; branchId: string; serviceId: string; scheduledAt: Date; durationMin: number; status: AppointmentStatus; wasConfirmed: boolean; isNewPatient: boolean; serviceAccepted: boolean | null };
  const appts: A[] = [];
  const nowMs = now.getTime();
  const svcFor = (doc: number, first: boolean) => {
    const opts = svc.filter((s) => s.doc === doc);
    // first visits are mostly consultations; procedures follow
    if (first) return r() < 0.8 ? opts[0] : opts[1];
    return r() < 0.45 ? opts[0] : opts[1];
  };
  const statusFor = (when: Date): { status: AppointmentStatus; wasConfirmed: boolean } => {
    const confirmed = r() < 0.86;
    if (when.getTime() >= nowMs) return { status: confirmed ? "CONFIRMED" : "BOOKED", wasConfirmed: confirmed };
    const x = r();
    if (x < 0.09) return { status: "CANCELLED", wasConfirmed: confirmed && r() < 0.5 };
    if (confirmed && x < 0.18) return { status: "NO_SHOW", wasConfirmed: true };
    if (!confirmed && x < 0.2) return { status: "NO_SHOW", wasConfirmed: false };
    return { status: "COMPLETED", wasConfirmed: confirmed };
  };
  const addAppt = (p: P, off: number, first: boolean) => {
    const s = svcFor(p.doc, first);
    const doc = docs[p.doc];
    const when = slotFor(doc, off, s.durationMin);
    if (!when) return null;
    const st = statusFor(when);
    const a: A = {
      id: randomUUID(), patientId: p.id, doctorId: doc.id, branchId: doc.branchId, serviceId: s.id, scheduledAt: when, durationMin: s.durationMin,
      ...st, isNewPatient: first,
      serviceAccepted: first && st.status === "COMPLETED" && (s.key === "derm" || s.key === "ortho" || s.key === "clean") ? r() < 0.55 : null,
    };
    appts.push(a);
    return a;
  };
  for (const p of patients) addAppt(p, p.firstOff, true);
  // repeat visits for a subset of patients (returning patients)
  let guard = 0;
  const target = 500 - 22; // leave room for upcoming
  while (appts.length < target && guard++ < 5000) {
    const p = pick(patients);
    const first = appts.find((a) => a.patientId === p.id);
    if (!first) continue;
    const firstOff = Math.round((first.scheduledAt.getTime() - nowMs) / 86400000);
    if (firstOff > -10) continue;
    const off = firstOff + 7 + Math.floor(r() * Math.min(120, -firstOff - 3));
    if (off >= -1) continue;
    addAppt(p, off, false);
  }
  // upcoming (next 14 days)
  while (appts.length < 500) {
    const p = pick(patients);
    addAppt(p, 1 + Math.floor(r() * 12), false);
  }
  appts.sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  // first visit = first COMPLETED appointment
  const firstVisit = new Map<string, Date>();
  for (const a of appts) if (a.status === "COMPLETED" && !firstVisit.has(a.patientId)) firstVisit.set(a.patientId, a.scheduledAt);

  await db.patient.createMany({ data: patients.map((p) => ({ id: p.id, clinicId, code: p.code, channelId: p.channelId, firstVisitAt: firstVisit.get(p.id) ?? null })) });
  await db.appointment.createMany({ data: appts.map((a) => ({ ...a, clinicId })) });

  // ---- enquiries (150) ----
  const enqChannels: [string, number][] = [["Instagram", 30], ["Google Ads", 22], ["Google Maps", 18], ["Website", 12], ["Google Search", 10], ["Facebook", 8]];
  const lostReasons: [string, number][] = [["Appointment time not suitable", 9], ["Price concerns", 6], ["Chose another clinic", 5], ["No response after first contact", 7], ["Only wanted information", 4]];
  const newPatientFirstAppts = appts.filter((a) => a.isNewPatient);
  const usedAppt = new Set<string>();
  const enquiries = [] as { id: string; clinicId: string; branchId: string; channelId: string; serviceId: string | null; patientId: string | null; receivedAt: Date; contactedAt: Date | null; bookedAt: Date | null; status: EnquiryStatus; lostReason: string | null }[];
  for (let i = 0; i < 150; i++) {
    const chName = weighted(enqChannels);
    const c = chByName[chName];
    const off = pickPastOffset(-HISTORY, 0);
    const receivedAt = new Date(dayStart(off).getTime() + (9 + Math.floor(r() * 11)) * 3600000);
    // conversion propensity by channel - Instagram generates interest but books less often
    const bookP = chName === "Instagram" ? 0.24 : chName === "Google Ads" ? 0.6 : chName === "Facebook" ? 0.35 : 0.55;
    const recent = nowMs - receivedAt.getTime() < 5 * 86400000;
    let status: EnquiryStatus;
    const x = r();
    if (recent && x < 0.6) status = r() < 0.5 ? "NEW" : "CONTACTED";
    else if (x < bookP) status = "BOOKED";
    else if (x < bookP + 0.12) status = "CONTACTED";
    else status = "LOST";
    const contactedAt = status === "NEW" ? null : new Date(receivedAt.getTime() + (1 + r() * 30) * 3600000);
    let patientId: string | null = null;
    let serviceId: string | null = null;
    let bookedAt: Date | null = null;
    if (status === "BOOKED") {
      // link to a new-patient appointment shortly after the enquiry, with the same channel where possible
      const cand = newPatientFirstAppts.find((a) => !usedAppt.has(a.id) && a.scheduledAt > receivedAt && a.scheduledAt.getTime() - receivedAt.getTime() < 12 * 86400000);
      if (cand) {
        usedAppt.add(cand.id);
        patientId = cand.patientId;
        serviceId = cand.serviceId;
        const p = patients.find((pp) => pp.id === cand.patientId)!;
        p.channelId = c.id; // enquiry source becomes the patient's acquisition channel
        bookedAt = new Date(Math.min(cand.scheduledAt.getTime() - 3600000, receivedAt.getTime() + (2 + r() * 40) * 3600000));
      } else {
        bookedAt = new Date(receivedAt.getTime() + (2 + r() * 40) * 3600000);
      }
    }
    enquiries.push({ id: randomUUID(), clinicId, branchId: r() < 0.55 ? b1 : b2, channelId: c.id, serviceId, patientId, receivedAt, contactedAt, bookedAt, status, lostReason: status === "LOST" ? weighted(lostReasons) : null });
  }
  await db.enquiry.createMany({ data: enquiries });
  // persist channel changes made by enquiry linking
  for (const p of patients) await db.patient.update({ where: { id: p.id }, data: { channelId: p.channelId } }).catch(() => undefined);
  const patientCh = new Map(patients.map((p) => [p.id, p.channelId]));

  // ---- revenue transactions: one per completed appointment ----
  const svcById = new Map(svc.map((s) => [s.id, s]));
  const txns = appts.filter((a) => a.status === "COMPLETED").map((a) => {
    const s = svcById.get(a.serviceId)!;
    const gross = new Decimal(s.price);
    const discount = r() < 0.15 ? gross.times(0.1).toDecimalPlaces(0) : new Decimal(0);
    const tax = s.key === "peel" ? gross.minus(discount).times(0.18).toDecimalPlaces(2) : new Decimal(0); // cosmetic procedure: GST (illustrative)
    const total = gross.minus(discount).plus(tax);
    const age = (nowMs - a.scheduledAt.getTime()) / 86400000;
    const x = r();
    let paid = total;
    if (age < 30 && x < 0.1) paid = new Decimal(0);
    else if (x < 0.06) paid = total.times(0.5).toDecimalPlaces(0);
    else if (age < 60 && x < 0.1) paid = new Decimal(0);
    const refund = paid.gt(0) && r() < 0.012 ? gross.minus(discount) : new Decimal(0);
    return {
      id: randomUUID(), clinicId, branchId: a.branchId, appointmentId: a.id, patientId: a.patientId, serviceId: a.serviceId, doctorId: a.doctorId,
      channelId: patientCh.get(a.patientId) ?? null, date: a.scheduledAt, gross: gross.toFixed(2), discount: discount.toFixed(2), tax: tax.toFixed(2),
      refund: refund.toFixed(2), paid: paid.toFixed(2), isNewPatient: a.isNewPatient,
    };
  });
  await db.transaction.createMany({ data: txns });

  // ---- marketing campaigns (6) - monthly spend rows ----
  const months: { start: Date; end: Date; idx: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const idx = today.year * 12 + (today.month - 1) - i;
    const y = Math.floor(idx / 12), m = (idx % 12) + 1;
    const ny = Math.floor((idx + 1) / 12), nm = ((idx + 1) % 12) + 1;
    months.push({ start: zonedTimeToUtc(y, m, 1, 0, 0, TZ), end: zonedTimeToUtc(ny, nm, 1, 0, 0, TZ), idx: 6 - i });
  }
  const campaigns: { name: string; channel: string; monthly: number; growth: number }[] = [
    { name: "Google Ads - Search 'clinic near me'", channel: "Google Ads", monthly: 4500, growth: 0.05 },
    { name: "Instagram - Skin care awareness", channel: "Instagram", monthly: 3500, growth: 0.15 },
    { name: "Facebook - Family health checks", channel: "Facebook", monthly: 800, growth: 0 },
    { name: "Website - SEO retainer", channel: "Website", monthly: 2000, growth: 0 },
    { name: "Newspaper insert - Whitefield", channel: "Newspaper insert", monthly: 2500, growth: 0 },
    { name: "Google Maps - profile photos & posts", channel: "Google Maps", monthly: 800, growth: 0 },
  ];
  const spendRows: { clinicId: string; channelId: string; campaign: string; periodStart: Date; periodEnd: Date; amount: string; source: string }[] = [];
  for (const c of campaigns) for (const m of months.slice(0, 6)) {
    if (c.channel === "Newspaper insert" && m.idx < 3) continue;
    spendRows.push({ clinicId, channelId: chByName[c.channel].id, campaign: c.name, periodStart: m.start, periodEnd: m.end, amount: (c.monthly * (1 + c.growth * m.idx)).toFixed(2), source: "demo" });
  }
  // current month: spend so far
  const cur = months[6];
  const frac = Math.min(1, (nowMs - cur.start.getTime()) / (cur.end.getTime() - cur.start.getTime()));
  for (const c of campaigns) spendRows.push({ clinicId, channelId: chByName[c.channel].id, campaign: c.name, periodStart: cur.start, periodEnd: new Date(Math.max(nowMs, cur.start.getTime() + 86400000)), amount: (c.monthly * (1 + c.growth * 6) * frac).toFixed(2), source: "demo" });
  await db.marketingSpend.createMany({ data: spendRows });

  // ---- expenses (~50) ----
  const exp: { clinicId: string; branchId: string | null; category: string; vendor: string; date: Date; amount: string; paidAmount: string; isRecurring: boolean; isFixed: boolean }[] = [];
  const revenueByMonth = (m: { start: Date; end: Date }) => txns.filter((t) => t.date >= m.start && t.date < m.end).reduce((a, t) => a.plus(t.gross), new Decimal(0));
  for (const m of months) {
    const d = (day: number) => new Date(m.start.getTime() + (day - 1) * 86400000 + 10 * 3600000);
    if (d(1).getTime() > nowMs) continue;
    const isCurrent = m.idx === 6;
    const add = (branchId: string | null, category: string, vendor: string, day: number, amount: number, fixed: boolean, recurring: boolean, paidShare = 1) => {
      if (d(day).getTime() > nowMs) return;
      exp.push({ clinicId, branchId, category, vendor, date: d(day), amount: amount.toFixed(2), paidAmount: (amount * paidShare).toFixed(2), isRecurring: recurring, isFixed: fixed });
    };
    add(b1, "rent", "Indiranagar premises (lease)", 1, 15000, true, true);
    add(b2, "rent", "Whitefield premises (lease)", 1, 11000, true, true);
    add(null, "salaries", "Front desk & nursing staff", 2, 22000 + m.idx * 600, true, true);
    add(null, "utilities", "Electricity & internet", 5, 4000 + Math.round(r() * 1000), true, true);
    add(null, "software", "Practice software subscriptions", 3, 2500, true, true);
    const rev = revenueByMonth(m).toNumber();
    add(null, "professional_fees", "Visiting consultant fees (revenue share)", isCurrent ? 7 : 28, Math.round(rev * 0.22), false, true, isCurrent ? 0 : 1);
    add(null, "consumables", "Medical & dental consumables", 12, Math.round(rev * 0.05 + 2000), false, false, m.idx >= 5 ? 0.6 : 1);
    if (m.idx === 2) add(b2, "equipment", "Dental chair servicing kit", 18, 12000, true, false);
    if (m.idx === 4) add(null, "insurance", "Professional indemnity (annual)", 9, 9000, true, false);
    if (m.idx === 5) add(b1, "maintenance", "AC maintenance", 21, 4500, false, false, 0);
  }
  // marketing expenses mirror marketing spend (paid monthly)
  for (const m of months.slice(0, 6)) {
    const total = spendRows.filter((s) => s.periodStart.getTime() === m.start.getTime()).reduce((a, s) => a + Number(s.amount), 0);
    exp.push({ clinicId, branchId: null, category: "marketing", vendor: "Advertising & listings", date: new Date(m.end.getTime() - 2 * 86400000), amount: total.toFixed(2), paidAmount: total.toFixed(2), isRecurring: true, isFixed: false });
  }
  await db.expense.createMany({ data: exp });

  // ---- reviews ----
  const goodTexts = ["Quick appointment and clear explanation.", "Friendly front desk.", "Clean clinic, easy parking.", "Good experience overall."];
  const midTexts = ["Good doctor, but waited longer than expected.", "Fine visit, parking was difficult."];
  const badTexts = ["Waited longer than expected.", "Billing was confusing."];
  const reviews = Array.from({ length: 42 }, () => {
    const off = pickPastOffset(-HISTORY, -1);
    const rating = weighted<number>([[5, 50], [4, 30], [3, 12], [2, 5], [1, 3]]);
    return { clinicId, platform: weighted<string>([["google", 70], ["practo", 20], ["facebook", 10]]), rating, date: dayStart(off), text: pick(rating >= 4 ? goodTexts : rating === 3 ? midTexts : badTexts), responded: r() < 0.42, source: "demo" };
  });
  await db.review.createMany({ data: reviews });

  // ---- competitors (illustrative only) ----
  const comp = [
    ["Lakeview Family Clinic", "Indiranagar", "General practice", 4.3, 410], ["BrightSmile Dental Studio", "Whitefield", "Dental", 4.6, 820], ["SkinFirst Dermatology", "Koramangala", "Dermatology", 4.4, 530],
    ["MotionCare Physio Centre", "HSR Layout", "Physiotherapy", 4.7, 290], ["CityCare Multispecialty", "Marathahalli", "Multi-specialty", 4.0, 1250], ["Greenleaf Health Hub", "Indiranagar", "Multi-specialty", 4.2, 360],
    ["PearlBay Dental", "Whitefield", "Dental", 4.1, 210], ["Northpoint Ortho Clinic", "Domlur", "Orthopaedics", 4.5, 175], ["WellSpring Diagnostics", "Whitefield", "Diagnostic centre", 3.9, 640], ["Harmony Kids Clinic", "Indiranagar", "Paediatrics", 4.8, 300],
  ] as const;
  await db.competitor.createMany({ data: comp.map(([name, location, specialty, rating, count]) => ({
    clinicId, name, location, specialty, reviewRating: rating, reviewCount: count, isIllustrative: true,
    services: "Illustrative - replace with your own research", pricingNotes: "Not collected (illustrative record)", positioning: "Illustrative example", strengths: "Illustrative example", weaknesses: "Illustrative example",
  })) });

  // ---- sample growth goal ----
  const lastMonth = months[5];
  const lastCollected = txns.filter((t) => t.date >= lastMonth.start && t.date < lastMonth.end).reduce((a, t) => a.plus(t.paid), new Decimal(0)).toDecimalPlaces(0);
  const goal = await db.goal.create({ data: { clinicId, title: "Increase monthly collected revenue by 15%", metric: "collected_revenue", baseline: lastCollected.toFixed(2), target: lastCollected.times(1.15).toDecimalPlaces(0).toFixed(2), horizonDays: 60, startDate: dayStart(-7) } });
  await db.growthTask.createMany({ data: [
    { clinicId, goalId: goal.id, title: "Call back every new enquiry within 2 hours", owner: "Front desk lead", dueDate: dayStart(7), status: "IN_PROGRESS", successMeasure: "Enquiry-to-booking above 60%" },
    { clinicId, goalId: goal.id, title: "Introduce day-before appointment reminders", owner: "Clinic manager", dueDate: dayStart(14), status: "TODO", successMeasure: "Missed appointments below 5%" },
    { clinicId, goalId: goal.id, title: "Review outstanding bills every Friday", owner: "Accounts", dueDate: dayStart(-1), status: "DONE", successMeasure: "Outstanding below 5% of billed", result: "First review recovered 6 pending payments." },
  ] });

  return clinicId;
}

/** Create (or reuse) the demo organisation + login, and (re)build its demo clinic. */
export async function ensureDemo(db: PrismaClient, hashPassword: (pw: string) => Promise<string>) {
  await ensurePlans(db);
  let user = await db.user.findUnique({ where: { email: DEMO_EMAIL } });
  let orgId: string;
  if (!user) {
    const org = await db.organisation.create({ data: { name: "Evergreen Health Pvt Ltd (Demo)", planKey: "enterprise" } });
    orgId = org.id;
    user = await db.user.create({ data: { email: DEMO_EMAIL, name: "Dr. Demo Owner", passwordHash: await hashPassword(DEMO_PASSWORD) } });
    await db.membership.create({ data: { userId: user.id, organisationId: org.id, role: "OWNER" } });
  } else {
    const m = await db.membership.findFirstOrThrow({ where: { userId: user.id } });
    orgId = m.organisationId;
  }
  return resetDemo(db, orgId);
}

/** Delete demo clinics in the organisation and regenerate. Never touches non-demo clinics. */
export async function resetDemo(db: PrismaClient, organisationId: string) {
  const demos = await db.clinic.findMany({ where: { organisationId, isDemo: true }, select: { id: true } });
  for (const c of demos) {
    await db.session.updateMany({ where: { clinicId: c.id }, data: { clinicId: null } });
    await db.clinic.delete({ where: { id: c.id } });
  }
  return seedDemoClinic(db, organisationId);
}

export async function ensurePlans(db: PrismaClient) {
  const plans = [
    { key: "starter", name: "Starter", entitlements: { maxClinics: 1, maxBranches: 1, maxDoctors: 2, maxImportsPerMonth: 5, features: ["dashboard", "revenue", "expenses", "acquisition", "reports_basic"] } },
    { key: "growth", name: "Growth", entitlements: { maxClinics: 1, maxBranches: 1, maxDoctors: 5, maxImportsPerMonth: 20, features: ["dashboard", "revenue", "expenses", "acquisition", "reports_basic", "advisor", "planner", "marketing", "reports_advanced"] } },
    { key: "professional", name: "Professional", entitlements: { maxClinics: 1, maxBranches: 2, maxDoctors: 25, maxImportsPerMonth: 100, features: ["dashboard", "revenue", "expenses", "acquisition", "reports_basic", "advisor", "planner", "marketing", "reports_advanced", "operations", "competitors", "advisor_advanced"] } },
    { key: "enterprise", name: "Enterprise", entitlements: { maxClinics: 50, maxBranches: 100, maxDoctors: 1000, maxImportsPerMonth: 1000, features: ["*"] } },
  ];
  for (const p of plans) await db.plan.upsert({ where: { key: p.key }, update: { name: p.name, entitlements: p.entitlements }, create: p });
}
