"use server";
/**
 * Data-entry server actions. Every action:
 *  1) authenticates and checks the role permission,
 *  2) validates input with zod,
 *  3) verifies every referenced id belongs to the current clinic (tenant isolation),
 *  4) writes an audit log entry.
 */
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getClinicContext, audit } from "@/lib/tenant";
import { EXPENSE_CATEGORIES } from "@/lib/constants";

const money = z.coerce.number().finite().min(0).max(100_000_000);
const optId = z.string().max(64).optional().transform((v) => (v ? v : undefined));

async function owned(clinicId: string, ids: { branchId?: string; channelId?: string; serviceId?: string; doctorId?: string; patientId?: string }) {
  const checks: Promise<unknown>[] = [];
  const miss = () => { throw new Error("Invalid reference"); };
  if (ids.branchId) checks.push(prisma.branch.findFirst({ where: { id: ids.branchId, clinicId } }).then((x) => x ?? miss()));
  if (ids.channelId) checks.push(prisma.channel.findFirst({ where: { id: ids.channelId, clinicId } }).then((x) => x ?? miss()));
  if (ids.serviceId) checks.push(prisma.service.findFirst({ where: { id: ids.serviceId, clinicId } }).then((x) => x ?? miss()));
  if (ids.doctorId) checks.push(prisma.doctor.findFirst({ where: { id: ids.doctorId, clinicId } }).then((x) => x ?? miss()));
  if (ids.patientId) checks.push(prisma.patient.findFirst({ where: { id: ids.patientId, clinicId } }).then((x) => x ?? miss()));
  await Promise.all(checks);
}

function done(...paths: string[]) {
  for (const p of paths) revalidatePath(p);
  revalidatePath("/dashboard");
}

// ---------- Enquiries ----------
export async function addEnquiry(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const d = z.object({ receivedAt: z.string().min(8), channelId: optId, branchId: optId, serviceId: optId }).parse(Object.fromEntries(form));
  await owned(clinic.id, d);
  const e = await prisma.enquiry.create({ data: { clinicId: clinic.id, receivedAt: new Date(d.receivedAt), channelId: d.channelId, branchId: d.branchId, serviceId: d.serviceId } });
  await audit(clinic.id, auth.user.id, "enquiry.create", "enquiry", e.id);
  done("/enquiries", "/journey");
}

export async function updateEnquiry(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const d = z.object({ id: z.string(), status: z.enum(["NEW", "CONTACTED", "BOOKED", "LOST"]), lostReason: z.string().max(200).optional() }).parse(Object.fromEntries(form));
  const now = new Date();
  const cur = await prisma.enquiry.findFirst({ where: { id: d.id, clinicId: clinic.id } });
  if (!cur) throw new Error("Not found");
  await prisma.enquiry.update({
    where: { id: cur.id },
    data: {
      status: d.status,
      lostReason: d.status === "LOST" ? d.lostReason || "Not recorded" : null,
      contactedAt: d.status !== "NEW" ? cur.contactedAt ?? now : cur.contactedAt,
      bookedAt: d.status === "BOOKED" ? cur.bookedAt ?? now : null,
    },
  });
  await audit(clinic.id, auth.user.id, "enquiry.update", "enquiry", d.id, { status: d.status });
  done("/enquiries", "/journey");
}

// ---------- Appointments ----------
export async function addAppointment(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const d = z.object({ scheduledAt: z.string().min(8), doctorId: optId, serviceId: optId, branchId: optId, patientCode: z.string().trim().max(40).optional(), isNewPatient: z.string().optional() }).parse(Object.fromEntries(form));
  await owned(clinic.id, d);
  let patientId: string | undefined;
  if (d.patientCode) {
    const p = await prisma.patient.upsert({ where: { clinicId_code: { clinicId: clinic.id, code: d.patientCode } }, update: {}, create: { clinicId: clinic.id, code: d.patientCode } });
    patientId = p.id;
  }
  const svc = d.serviceId ? await prisma.service.findUnique({ where: { id: d.serviceId } }) : null;
  const a = await prisma.appointment.create({ data: { clinicId: clinic.id, scheduledAt: new Date(d.scheduledAt), doctorId: d.doctorId, serviceId: d.serviceId, branchId: d.branchId, patientId, durationMin: svc?.durationMin ?? 20, isNewPatient: d.isNewPatient === "on" } });
  await audit(clinic.id, auth.user.id, "appointment.create", "appointment", a.id);
  done("/appointments");
}

export async function updateAppointmentStatus(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const d = z.object({ id: z.string(), status: z.enum(["BOOKED", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"]) }).parse(Object.fromEntries(form));
  const r = await prisma.appointment.updateMany({ where: { id: d.id, clinicId: clinic.id }, data: { status: d.status, ...(d.status === "CONFIRMED" ? { wasConfirmed: true } : {}) } });
  if (r.count) await audit(clinic.id, auth.user.id, "appointment.status", "appointment", d.id, { status: d.status });
  done("/appointments");
}

// ---------- Revenue ----------
export async function addTransaction(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const d = z.object({ date: z.string().min(8), serviceId: optId, doctorId: optId, branchId: optId, channelId: optId, gross: money, discount: money.default(0), tax: money.default(0), paid: money.default(0), isNewPatient: z.string().optional() }).parse(Object.fromEntries(form));
  await owned(clinic.id, d);
  if (d.discount > d.gross) throw new Error("Discount cannot exceed the bill.");
  const t = await prisma.transaction.create({ data: { clinicId: clinic.id, date: new Date(d.date), serviceId: d.serviceId, doctorId: d.doctorId, branchId: d.branchId, channelId: d.channelId, gross: d.gross.toFixed(2), discount: d.discount.toFixed(2), tax: d.tax.toFixed(2), paid: d.paid.toFixed(2), isNewPatient: d.isNewPatient === "on" } });
  await audit(clinic.id, auth.user.id, "transaction.create", "transaction", t.id);
  done("/revenue", "/financial-health");
}

export async function updateTransaction(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const d = z.object({ id: z.string(), paid: money, refund: money.default(0) }).parse(Object.fromEntries(form));
  const r = await prisma.transaction.updateMany({ where: { id: d.id, clinicId: clinic.id, deletedAt: null }, data: { paid: d.paid.toFixed(2), refund: d.refund.toFixed(2) } });
  if (r.count) await audit(clinic.id, auth.user.id, "transaction.update", "transaction", d.id, { paid: d.paid, refund: d.refund });
  done("/revenue", "/financial-health");
}

// ---------- Expenses ----------
export async function addExpense(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const d = z.object({ date: z.string().min(8), category: z.string().refine((c) => EXPENSE_CATEGORIES.includes(c)), vendor: z.string().max(120).optional(), amount: money, paidAmount: money, branchId: optId, isRecurring: z.string().optional(), isFixed: z.string().optional() }).parse(Object.fromEntries(form));
  await owned(clinic.id, d);
  const e = await prisma.expense.create({ data: { clinicId: clinic.id, date: new Date(d.date), category: d.category, vendor: d.vendor || null, amount: d.amount.toFixed(2), paidAmount: Math.min(d.paidAmount, d.amount).toFixed(2), branchId: d.branchId, isRecurring: d.isRecurring === "on", isFixed: d.isFixed === "on" } });
  await audit(clinic.id, auth.user.id, "expense.create", "expense", e.id);
  done("/expenses", "/financial-health");
}

export async function deleteExpense(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const id = String(form.get("id"));
  const r = await prisma.expense.updateMany({ where: { id, clinicId: clinic.id }, data: { deletedAt: new Date() } }); // soft delete
  if (r.count) await audit(clinic.id, auth.user.id, "expense.delete", "expense", id);
  done("/expenses", "/financial-health");
}

// ---------- Marketing ----------
export async function addSpend(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const d = z.object({ channelId: z.string(), campaign: z.string().trim().min(2).max(120), periodStart: z.string().min(8), periodEnd: z.string().min(8), amount: money }).parse(Object.fromEntries(form));
  await owned(clinic.id, d);
  if (new Date(d.periodEnd) <= new Date(d.periodStart)) throw new Error("End must be after start.");
  await prisma.marketingSpend.create({ data: { clinicId: clinic.id, channelId: d.channelId, campaign: d.campaign, periodStart: new Date(d.periodStart), periodEnd: new Date(d.periodEnd), amount: d.amount.toFixed(2), source: "manual" } });
  await audit(clinic.id, auth.user.id, "marketing.spend.create");
  done("/marketing");
}

export async function addChannel(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const name = z.string().trim().min(2).max(60).parse(form.get("name"));
  await prisma.channel.upsert({ where: { clinicId_name: { clinicId: clinic.id, name } }, update: {}, create: { clinicId: clinic.id, name, kind: "other" } });
  await audit(clinic.id, auth.user.id, "channel.create");
  done("/marketing", "/enquiries");
}

export async function addReview(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const d = z.object({ platform: z.string().max(30), rating: z.coerce.number().int().min(1).max(5), date: z.string().min(8), text: z.string().max(1000).optional() }).parse(Object.fromEntries(form));
  await prisma.review.create({ data: { clinicId: clinic.id, platform: d.platform, rating: d.rating, date: new Date(d.date), text: d.text || null, source: "manual" } });
  await audit(clinic.id, auth.user.id, "review.create");
  done("/marketing");
}

export async function markReviewResponded(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const id = String(form.get("id"));
  const r = await prisma.review.updateMany({ where: { id, clinicId: clinic.id }, data: { responded: true } });
  if (r.count) await audit(clinic.id, auth.user.id, "review.responded", "review", id);
  done("/marketing");
}

// ---------- Competitors ----------
export async function addCompetitor(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const s = (n: number) => z.string().trim().max(n).optional().transform((v) => v || null);
  const d = z.object({ name: z.string().trim().min(2).max(120), location: s(120), specialty: s(80), services: s(500), website: s(200), pricingNotes: s(500), reviewRating: z.string().optional(), reviewCount: z.string().optional(), positioning: s(500), strengths: s(500), weaknesses: s(500) }).parse(Object.fromEntries(form));
  if (d.website && !/^https?:\/\//.test(d.website)) throw new Error("Website must start with http:// or https://");
  const rating = d.reviewRating ? Math.min(5, Math.max(0, Number(d.reviewRating))) : null;
  const count = d.reviewCount ? Math.max(0, Math.round(Number(d.reviewCount))) : null;
  await prisma.competitor.create({ data: { clinicId: clinic.id, name: d.name, location: d.location, specialty: d.specialty, services: d.services, website: d.website, pricingNotes: d.pricingNotes, reviewRating: rating === null || Number.isNaN(rating) ? null : rating, reviewCount: count === null || Number.isNaN(count) ? null : count, positioning: d.positioning, strengths: d.strengths, weaknesses: d.weaknesses } });
  await audit(clinic.id, auth.user.id, "competitor.create");
  done("/competitors");
}

export async function deleteCompetitor(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:data");
  const id = String(form.get("id"));
  const r = await prisma.competitor.deleteMany({ where: { id, clinicId: clinic.id } });
  if (r.count) await audit(clinic.id, auth.user.id, "competitor.delete", "competitor", id);
  done("/competitors");
}

// ---------- Services ----------
export async function updateService(form: FormData) {
  const { auth, clinic } = await getClinicContext("manage:settings");
  const d = z.object({ id: z.string(), price: money, directCost: z.string().optional(), followUpDays: z.string().optional() }).parse(Object.fromEntries(form));
  const dc = d.directCost ? Number(d.directCost) : null;
  const fu = d.followUpDays ? Math.round(Number(d.followUpDays)) : null;
  const r = await prisma.service.updateMany({ where: { id: d.id, clinicId: clinic.id }, data: { price: d.price.toFixed(2), directCost: dc !== null && dc >= 0 ? dc.toFixed(2) : null, followUpDays: fu && fu > 0 ? fu : null } });
  if (r.count) await audit(clinic.id, auth.user.id, "service.update", "service", d.id);
  done("/services");
}

export async function addService(form: FormData) {
  const { auth, clinic } = await getClinicContext("manage:settings");
  const d = z.object({ name: z.string().trim().min(2).max(100), category: z.string().trim().max(60).default("Other"), price: money, durationMin: z.coerce.number().int().min(5).max(480) }).parse(Object.fromEntries(form));
  await prisma.service.upsert({ where: { clinicId_name: { clinicId: clinic.id, name: d.name } }, update: { price: d.price.toFixed(2), active: true }, create: { clinicId: clinic.id, name: d.name, category: d.category || "Other", price: d.price.toFixed(2), durationMin: d.durationMin } });
  await audit(clinic.id, auth.user.id, "service.create");
  done("/services");
}
