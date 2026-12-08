"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getClinicContext, audit } from "@/lib/tenant";
import { loadPage } from "@/lib/page";
import { rulesProvider, type AdvisorAnswer } from "@/lib/advisor/ask";

export async function askAction(_: AdvisorAnswer | undefined, form: FormData): Promise<AdvisorAnswer> {
  const q = String(form.get("q") ?? "").slice(0, 300);
  const period = String(form.get("period") ?? "month");
  const { snap, recs, fmt } = await loadPage({ period });
  return rulesProvider.answer(q, snap, recs, fmt);
}

export async function planRecommendation(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:plan");
  const key = String(form.get("key"));
  const title = String(form.get("title")).slice(0, 200);
  const measure = String(form.get("measure") ?? "").slice(0, 300);
  const days = Math.min(90, Math.max(1, Number(form.get("days") ?? 14)));
  await prisma.growthTask.create({ data: { clinicId: clinic.id, recommendationKey: key, title, successMeasure: measure, dueDate: new Date(Date.now() + days * 86400000), owner: "Unassigned" } });
  await prisma.recommendationState.upsert({ where: { clinicId_key: { clinicId: clinic.id, key } }, update: { status: "planned" }, create: { clinicId: clinic.id, key, status: "planned" } });
  await audit(clinic.id, auth.user.id, "recommendation.planned", "recommendation", key);
  revalidatePath("/advisor");
  revalidatePath("/planner");
}

export async function dismissRecommendation(form: FormData) {
  const { auth, clinic } = await getClinicContext("edit:plan");
  const key = String(form.get("key"));
  await prisma.recommendationState.upsert({ where: { clinicId_key: { clinicId: clinic.id, key } }, update: { status: "dismissed" }, create: { clinicId: clinic.id, key, status: "dismissed" } });
  await audit(clinic.id, auth.user.id, "recommendation.dismissed", "recommendation", key);
  revalidatePath("/advisor");
}
