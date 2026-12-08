import type { PrismaClient } from "@prisma/client";
import type { Dataset } from "./analytics/snapshot";
import type { WeeklySchedule } from "./analytics/types";
import type { RevenueBasis } from "./analytics/metrics";

/**
 * Load every record the analytics engine needs for ONE clinic.
 * Tenant isolation: every query filters by clinicId; callers must have verified the clinic belongs
 * to the user's organisation (see tenant.ts).
 */
export async function loadDataset(db: PrismaClient, clinicId: string, since?: Date): Promise<Dataset> {
  const clinic = await db.clinic.findUniqueOrThrow({ where: { id: clinicId } });
  const dateFilter = since ? { gte: since } : undefined;
  const [branches, doctors, services, channels, appts, txns, enqs, expenses, spends, patients, reviews] = await Promise.all([
    db.branch.findMany({ where: { clinicId, deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.doctor.findMany({ where: { clinicId, active: true }, orderBy: { name: "asc" } }),
    db.service.findMany({ where: { clinicId, active: true }, orderBy: { name: "asc" } }),
    db.channel.findMany({ where: { clinicId }, orderBy: { name: "asc" } }),
    db.appointment.findMany({ where: { clinicId, scheduledAt: dateFilter } }),
    db.transaction.findMany({ where: { clinicId, deletedAt: null, date: dateFilter } }),
    db.enquiry.findMany({ where: { clinicId, receivedAt: dateFilter } }),
    db.expense.findMany({ where: { clinicId, deletedAt: null, date: dateFilter } }),
    db.marketingSpend.findMany({ where: { clinicId } }),
    db.patient.findMany({ where: { clinicId }, select: { id: true, channelId: true } }),
    db.review.findMany({ where: { clinicId } }),
  ]);
  return {
    clinic: {
      id: clinic.id, name: clinic.name, currency: clinic.currency, locale: clinic.locale, timezone: clinic.timezone, dateFormat: clinic.dateFormat,
      revenueBasis: (clinic.revenueBasis as RevenueBasis) ?? "collected", specialty: clinic.specialty, isDemo: clinic.isDemo, country: clinic.country,
      settings: (clinic.settings as Record<string, unknown>) ?? {},
    },
    branches,
    doctors: doctors.map((d) => ({ id: d.id, name: d.name, branchId: d.branchId, schedule: (d.schedule as WeeklySchedule) ?? {} })),
    services: services.map((s) => ({ id: s.id, name: s.name, category: s.category, price: s.price, directCost: s.directCost, followUpDays: s.followUpDays })),
    channels: channels.map((c) => ({ id: c.id, name: c.name, kind: c.kind })),
    appts: appts.map((a) => ({ id: a.id, scheduledAt: a.scheduledAt, status: a.status, wasConfirmed: a.wasConfirmed, durationMin: a.durationMin, isNewPatient: a.isNewPatient, doctorId: a.doctorId, branchId: a.branchId, serviceId: a.serviceId, patientId: a.patientId, serviceAccepted: a.serviceAccepted })),
    txns: txns.map((t) => ({ id: t.id, date: t.date, gross: t.gross, discount: t.discount, tax: t.tax, refund: t.refund, paid: t.paid, serviceId: t.serviceId, doctorId: t.doctorId, branchId: t.branchId, channelId: t.channelId, patientId: t.patientId, isNewPatient: t.isNewPatient })),
    enqs: enqs.map((e) => ({ id: e.id, receivedAt: e.receivedAt, contactedAt: e.contactedAt, bookedAt: e.bookedAt, status: e.status, channelId: e.channelId, branchId: e.branchId, lostReason: e.lostReason })),
    expenses: expenses.map((e) => ({ id: e.id, date: e.date, amount: e.amount, paidAmount: e.paidAmount, category: e.category, isFixed: e.isFixed, isRecurring: e.isRecurring, branchId: e.branchId })),
    spends: spends.map((s) => ({ channelId: s.channelId, campaign: s.campaign, periodStart: s.periodStart, periodEnd: s.periodEnd, amount: s.amount })),
    patientChannel: new Map(patients.map((p) => [p.id, p.channelId])),
    reviews: reviews.map((r) => ({ rating: r.rating, date: r.date, responded: r.responded, platform: r.platform })),
  };
}

/** Restrict a dataset to one branch (for branch views). Doctors without a branch are excluded. */
export function filterBranch(ds: Dataset, branchId: string): Dataset {
  return {
    ...ds,
    branches: ds.branches.filter((b) => b.id === branchId),
    doctors: ds.doctors.filter((d) => d.branchId === branchId),
    appts: ds.appts.filter((a) => a.branchId === branchId),
    txns: ds.txns.filter((t) => t.branchId === branchId),
    enqs: ds.enqs.filter((e) => e.branchId === branchId),
    expenses: ds.expenses.filter((e) => e.branchId === branchId),
  };
}
