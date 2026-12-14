"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getClinicContext, audit, ForbiddenError } from "@/lib/tenant";
import { requireAuth, hashPassword, passwordProblem } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { US_TIMEZONES } from "@/lib/locale";
import { resetDemo } from "@/lib/demo/seed";

export type FormState = { ok?: boolean; error?: string; message?: string } | undefined;

// ---------- Notifications ----------
export async function markNotificationRead(form: FormData) {
  const { clinic } = await getClinicContext("view:dashboard");
  const id = String(form.get("id") ?? "");
  await prisma.notification.updateMany({ where: { clinicId: clinic.id, ...(id === "all" ? {} : { id }), readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/", "layout");
}

// ---------- Clinic settings ----------
const TIMEZONES = ["Asia/Kolkata", ...US_TIMEZONES];
export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  const { auth, clinic } = await getClinicContext("manage:settings");
  const num = (min: number, max: number) => z.coerce.number().min(min).max(max);
  const p = z.object({
    name: z.string().trim().min(2).max(120),
    country: z.enum(["IN", "US"]),
    currency: z.enum(["INR", "USD"]),
    timezone: z.string().refine((t) => TIMEZONES.includes(t), "Unsupported timezone"),
    dateFormat: z.enum(["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]),
    revenueBasis: z.enum(["collected", "billed"]),
    taxRatePct: num(0, 50),
    missedRatePct: num(1, 100), utilisationPct: num(1, 100), collectionPct: num(1, 100), revenueDropPct: num(1, 100), unansweredReviews: num(0, 1000),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  const d = p.data;
  const settings = { ...(clinic.settings as object), alerts: { missedRatePct: d.missedRatePct, utilisationPct: d.utilisationPct, collectionPct: d.collectionPct, revenueDropPct: d.revenueDropPct, unansweredReviews: d.unansweredReviews } };
  await prisma.clinic.update({ where: { id: clinic.id }, data: { name: d.name, country: d.country, currency: d.currency, locale: d.country === "IN" ? "en-IN" : "en-US", timezone: d.timezone, dateFormat: d.dateFormat, revenueBasis: d.revenueBasis, taxRatePct: d.taxRatePct.toFixed(2), settings } });
  await audit(clinic.id, auth.user.id, "clinic.settings.update");
  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved." };
}

export async function resetDemoAction() {
  const { auth, clinic } = await getClinicContext("reset:demo");
  if (!clinic.isDemo) throw new ForbiddenError("Only demo clinics can be reset");
  const fresh = await resetDemo(prisma, auth.organisationId);
  await prisma.session.update({ where: { id: auth.sessionId }, data: { clinicId: fresh } });
  await audit(fresh, auth.user.id, "demo.reset");
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

// ---------- Users ----------
const ROLES = ["ADMIN", "MANAGER", "DOCTOR", "RECEPTIONIST", "VIEWER"] as const;
export async function addUser(_: FormState, form: FormData): Promise<FormState> {
  const auth = await requireAuth();
  if (!can(auth.role, "manage:users")) return { error: "You do not have permission to manage users." };
  const p = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().toLowerCase().email(), role: z.enum(ROLES), password: z.string() }).safeParse(Object.fromEntries(form));
  if (!p.success) return { error: "Check the name, email and role." };
  const d = p.data;
  if (auth.role !== "OWNER" && d.role === "ADMIN") return { error: "Only the owner can add admins." };
  const existing = await prisma.user.findUnique({ where: { email: d.email } });
  if (existing) {
    const m = await prisma.membership.findUnique({ where: { userId_organisationId: { userId: existing.id, organisationId: auth.organisationId } } });
    if (m) return { error: "This person is already a member." };
    // Never reveal whether an email exists in another organisation; add membership without touching their password.
    await prisma.membership.create({ data: { userId: existing.id, organisationId: auth.organisationId, role: d.role } });
  } else {
    const prob = passwordProblem(d.password);
    if (prob) return { error: `Temporary password: ${prob}` };
    const u = await prisma.user.create({ data: { email: d.email, name: d.name, passwordHash: await hashPassword(d.password) } });
    await prisma.membership.create({ data: { userId: u.id, organisationId: auth.organisationId, role: d.role } });
  }
  await audit(null, auth.user.id, "user.add", "membership", undefined, { role: d.role, organisationId: auth.organisationId });
  revalidatePath("/users");
  return { ok: true, message: `${d.name} added. Share the temporary password with them privately; no email is sent.` };
}

export async function changeRole(form: FormData) {
  const auth = await requireAuth();
  if (!can(auth.role, "manage:users")) throw new ForbiddenError();
  const id = String(form.get("id"));
  const role = z.enum(ROLES).parse(form.get("role"));
  const m = await prisma.membership.findFirst({ where: { id, organisationId: auth.organisationId } });
  if (!m || m.role === "OWNER" || m.userId === auth.user.id) throw new ForbiddenError("Cannot change this member");
  if (auth.role !== "OWNER" && (role === "ADMIN" || m.role === "ADMIN")) throw new ForbiddenError("Only the owner can change admins");
  await prisma.membership.update({ where: { id }, data: { role } });
  await audit(null, auth.user.id, "user.role", "membership", id, { role });
  revalidatePath("/users");
}

export async function removeUser(form: FormData) {
  const auth = await requireAuth();
  if (!can(auth.role, "manage:users")) throw new ForbiddenError();
  const id = String(form.get("id"));
  const m = await prisma.membership.findFirst({ where: { id, organisationId: auth.organisationId } });
  if (!m || m.role === "OWNER" || m.userId === auth.user.id) throw new ForbiddenError("Cannot remove this member");
  if (auth.role !== "OWNER" && m.role === "ADMIN") throw new ForbiddenError("Only the owner can remove admins");
  await prisma.$transaction([prisma.session.deleteMany({ where: { userId: m.userId, organisationId: auth.organisationId } }), prisma.membership.delete({ where: { id } })]);
  await audit(null, auth.user.id, "user.remove", "membership", id);
  revalidatePath("/users");
}

