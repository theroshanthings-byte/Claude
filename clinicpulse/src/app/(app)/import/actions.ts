"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getClinicContext, audit } from "@/lib/tenant";
import { IMPORT_KINDS, MAX_ROWS, validateRows, lookupMap, type ImportKind, type RowError } from "@/lib/import";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { zonedTimeToUtc } from "@/lib/locale";

export type ImportResult = { ok: boolean; dryRun: boolean; total: number; valid: number; imported: number; skippedExisting: number; errors: RowError[]; message?: string };

export async function runImport(input: { kind: ImportKind; fileName: string; mapping: Record<string, string>; rows: Record<string, string>[]; dryRun: boolean }): Promise<ImportResult> {
  const { auth, clinic } = await getClinicContext("import:data");
  const kind = input.kind;
  const base = { ok: false, dryRun: input.dryRun, total: input.rows?.length ?? 0, valid: 0, imported: 0, skippedExisting: 0, errors: [] as RowError[] };
  if (!(kind in IMPORT_KINDS)) return { ...base, message: "Unknown import type" };
  if (!Array.isArray(input.rows) || input.rows.length === 0) return { ...base, message: "The file has no data rows" };
  if (input.rows.length > MAX_ROWS) return { ...base, message: `Too many rows: the limit is ${MAX_ROWS} per file` };
  const id = clinic.id;
  const [services, doctors, branches, channels] = await Promise.all([
    prisma.service.findMany({ where: { clinicId: id }, select: { id: true, name: true } }),
    prisma.doctor.findMany({ where: { clinicId: id }, select: { id: true, name: true } }),
    prisma.branch.findMany({ where: { clinicId: id }, select: { id: true, name: true } }),
    prisma.channel.findMany({ where: { clinicId: id }, select: { id: true, name: true } }),
  ]);
  const tz = clinic.timezone;
  const offset = (d: Date) => (d.getTime() - zonedTimeToUtc(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), tz).getTime()) / 60000;
  const { valid, errors } = validateRows(kind, input.rows, input.mapping ?? {}, { services: lookupMap(services), doctors: lookupMap(doctors), branches: lookupMap(branches), channels: lookupMap(channels), categories: [...EXPENSE_CATEGORIES] }, offset);

  // Duplicate prevention against rows already in the database (by your record ID).
  const refs = valid.map((r) => r.externalRef).filter(Boolean) as string[];
  const model = { appointments: prisma.appointment, transactions: prisma.transaction, expenses: prisma.expense, enquiries: prisma.enquiry }[kind] as unknown as { findMany: (a: object) => Promise<{ externalRef: string | null }[]> };
  const existing = new Set(refs.length ? (await model.findMany({ where: { clinicId: id, externalRef: { in: refs } }, select: { externalRef: true } })).map((r) => r.externalRef) : []);
  const toInsert = valid.filter((r) => !r.externalRef || !existing.has(String(r.externalRef)));
  const result: ImportResult = { ...base, ok: true, valid: valid.length, skippedExisting: valid.length - toInsert.length, errors: errors.slice(0, 200) };
  if (input.dryRun || toInsert.length === 0) return result;

  // Patients: identified only by code; create missing codes.
  const codes = [...new Set(toInsert.map((r) => r.patientCode).filter(Boolean) as string[])];
  const patientId = new Map<string, string>();
  if (codes.length) {
    const found = await prisma.patient.findMany({ where: { clinicId: id, code: { in: codes } }, select: { id: true, code: true } });
    found.forEach((p) => patientId.set(p.code, p.id));
    const missing = codes.filter((c) => !patientId.has(c));
    if (missing.length) await prisma.patient.createMany({ data: missing.map((code) => ({ clinicId: id, code })), skipDuplicates: true });
    (await prisma.patient.findMany({ where: { clinicId: id, code: { in: missing } }, select: { id: true, code: true } })).forEach((p) => patientId.set(p.code, p.id));
  }
  const pid = (r: (typeof toInsert)[number]) => (r.patientCode ? patientId.get(String(r.patientCode)) ?? null : null);
  const s = (v: unknown) => (v === null || v === undefined ? null : String(v));
  let count = 0;
  if (kind === "appointments") count = (await prisma.appointment.createMany({ skipDuplicates: true, data: toInsert.map((r) => ({ clinicId: id, externalRef: s(r.externalRef), scheduledAt: r.scheduledAt as Date, status: r.status as never, serviceId: s(r.serviceId), doctorId: s(r.doctorId), branchId: s(r.branchId), patientId: pid(r), durationMin: (r.durationMin as number) ?? 20, isNewPatient: !!r.isNewPatient })) })).count;
  if (kind === "transactions") count = (await prisma.transaction.createMany({ skipDuplicates: true, data: toInsert.map((r) => ({ clinicId: id, externalRef: s(r.externalRef), date: r.date as Date, gross: String(r.gross), discount: s(r.discount) ?? "0", tax: s(r.tax) ?? "0", refund: s(r.refund) ?? "0", paid: s(r.paid) ?? "0", serviceId: s(r.serviceId), doctorId: s(r.doctorId), branchId: s(r.branchId), channelId: s(r.channelId), patientId: pid(r), isNewPatient: !!r.isNewPatient })) })).count;
  if (kind === "expenses") count = (await prisma.expense.createMany({ skipDuplicates: true, data: toInsert.map((r) => ({ clinicId: id, externalRef: s(r.externalRef), date: r.date as Date, category: String(r.category), amount: String(r.amount), paidAmount: s(r.paidAmount) ?? "0", vendor: s(r.vendor), branchId: s(r.branchId), isFixed: !!r.isFixed, isRecurring: !!r.isRecurring })) })).count;
  if (kind === "enquiries") count = (await prisma.enquiry.createMany({ skipDuplicates: true, data: toInsert.map((r) => ({ clinicId: id, externalRef: s(r.externalRef), receivedAt: r.receivedAt as Date, status: (s(r.status) ?? "NEW") as never, channelId: s(r.channelId), serviceId: s(r.serviceId), branchId: s(r.branchId), lostReason: s(r.lostReason) })) })).count;

  await prisma.dataImport.create({ data: { clinicId: id, kind, fileName: input.fileName.slice(0, 200), rowCount: input.rows.length, imported: count, skipped: input.rows.length - count, createdBy: auth.user.id } });
  await audit(id, auth.user.id, "import." + kind, "dataImport", undefined, { rows: input.rows.length, imported: count });
  revalidatePath("/", "layout");
  return { ...result, imported: count };
}
