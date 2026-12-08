"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, destroySession, hashPassword, passwordProblem, verifyPassword, getAuth } from "@/lib/auth";
import { audit } from "@/lib/tenant";
import { ensurePlans } from "@/lib/demo/seed";

export type FormState = { error?: string; ok?: string } | undefined;

// naive in-memory throttle per email (per server instance) to slow brute force
const attempts = new Map<string, { n: number; t: number }>();

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({ email: z.string().email(), password: z.string().min(1).max(200) }).safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Enter a valid email and password." };
  const email = parsed.data.email.toLowerCase().trim();
  const a = attempts.get(email);
  if (a && a.n >= 8 && Date.now() - a.t < 15 * 60000) return { error: "Too many attempts. Try again in 15 minutes." };
  const user = await prisma.user.findUnique({ where: { email }, include: { memberships: true } });
  const ok = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
  if (!user || !ok || !user.memberships.length) {
    attempts.set(email, { n: (a?.n ?? 0) + 1, t: Date.now() });
    return { error: "Email or password is incorrect." };
  }
  attempts.delete(email);
  const m = user.memberships[0];
  const clinic = await prisma.clinic.findFirst({ where: { organisationId: m.organisationId, deletedAt: null }, orderBy: { createdAt: "asc" } });
  await createSession(user.id, m.organisationId, clinic?.id ?? null);
  await audit(clinic?.id ?? null, user.id, "auth.login");
  redirect(clinic ? "/dashboard" : "/onboarding");
}

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().email().max(200),
    password: z.string().max(200),
    organisation: z.string().trim().min(2).max(120),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Please fill in every field." };
  const problem = passwordProblem(parsed.data.password);
  if (problem) return { error: problem };
  const email = parsed.data.email.toLowerCase().trim();
  if (await prisma.user.findUnique({ where: { email } })) return { error: "An account with this email already exists. Try signing in." };
  await ensurePlans(prisma);
  const org = await prisma.organisation.create({ data: { name: parsed.data.organisation, planKey: "growth" } });
  const user = await prisma.user.create({ data: { email, name: parsed.data.name, passwordHash: await hashPassword(parsed.data.password) } });
  await prisma.membership.create({ data: { userId: user.id, organisationId: org.id, role: "OWNER" } });
  await createSession(user.id, org.id, null);
  await audit(null, user.id, "auth.register");
  redirect("/onboarding");
}

export async function logoutAction() {
  const a = await getAuth();
  await destroySession();
  if (a) await audit(a.clinicId, a.user.id, "auth.logout");
  redirect("/login");
}

export async function switchClinicAction(form: FormData) {
  const a = await getAuth();
  if (!a) redirect("/login");
  const id = String(form.get("clinicId") ?? "");
  const c = await prisma.clinic.findFirst({ where: { id, organisationId: a.organisationId, deletedAt: null } });
  if (c) await prisma.session.update({ where: { id: a.sessionId }, data: { clinicId: c.id } });
  redirect("/dashboard");
}
