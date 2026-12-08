"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getClinicContext, audit } from "@/lib/tenant";
import { GOAL_METRICS } from "@/lib/goals";

export async function createGoal(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:plan");
  const d = z.object({
    title: z.string().trim().min(3).max(200),
    metric: z.enum(Object.keys(GOAL_METRICS) as [string, ...string[]]),
    baseline: z.coerce.number().finite().min(0),
    target: z.coerce.number().finite().min(0),
    horizonDays: z.coerce.number().int().refine((v) => [30, 60, 90].includes(v)),
  }).parse(Object.fromEntries(form));
  const g = await prisma.goal.create({ data: { clinicId: clinic.id, title: d.title, metric: d.metric, baseline: d.baseline.toFixed(2), target: d.target.toFixed(2), horizonDays: d.horizonDays, startDate: new Date() } });
  await audit(clinic.id, auth.user.id, "goal.create", "goal", g.id);
  revalidatePath("/planner");
}

export async function createTask(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:plan");
  const d = z.object({
    title: z.string().trim().min(3).max(200),
    owner: z.string().trim().max(100).optional(),
    dueDate: z.string().optional(),
    goalId: z.string().optional(),
    successMeasure: z.string().max(300).optional(),
  }).parse(Object.fromEntries(form));
  let goalId: string | null = null;
  if (d.goalId) {
    const g = await prisma.goal.findFirst({ where: { id: d.goalId, clinicId: clinic.id } }); // tenant check
    goalId = g?.id ?? null;
  }
  const t = await prisma.growthTask.create({ data: { clinicId: clinic.id, goalId, title: d.title, owner: d.owner || null, dueDate: d.dueDate ? new Date(d.dueDate) : null, successMeasure: d.successMeasure || null } });
  await audit(clinic.id, auth.user.id, "task.create", "task", t.id);
  revalidatePath("/planner");
}

export async function updateTask(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:plan");
  const id = String(form.get("id"));
  const status = z.enum(["TODO", "IN_PROGRESS", "DONE"]).parse(form.get("status"));
  const result = String(form.get("result") ?? "").slice(0, 500) || undefined;
  const r = await prisma.growthTask.updateMany({ where: { id, clinicId: clinic.id }, data: { status, ...(result !== undefined ? { result } : {}) } });
  if (r.count) await audit(clinic.id, auth.user.id, "task.update", "task", id, { status });
  revalidatePath("/planner");
}

export async function deleteGoal(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:plan");
  const id = String(form.get("id"));
  const r = await prisma.goal.deleteMany({ where: { id, clinicId: clinic.id } });
  if (r.count) await audit(clinic.id, auth.user.id, "goal.delete", "goal", id);
  revalidatePath("/planner");
}
