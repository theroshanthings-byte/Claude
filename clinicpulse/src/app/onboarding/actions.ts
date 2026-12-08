"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { REGIONS, US_TIMEZONES } from "@/lib/locale";
import { audit } from "@/lib/tenant";
import { seedDemoClinic } from "@/lib/demo/seed";

const schema = z.object({
  organisation: z.string().trim().min(2).max(120),
  clinicName: z.string().trim().min(2).max(120),
  city: z.string().trim().max(80).optional().default(""),
  country: z.enum(["IN", "US"]),
  timezone: z.string().max(60),
  specialty: z.string().max(40),
  doctors: z.array(z.string().trim().min(2).max(100)).min(1).max(50),
  branches: z.array(z.string().trim().min(2).max(100)).min(1).max(20),
  services: z.array(z.object({ name: z.string().trim().min(2).max(100), category: z.string().max(60), price: z.number().min(0).max(10_000_000), durationMin: z.number().int().min(5).max(480), followUpDays: z.number().int().min(1).max(730).nullable() })).min(1).max(100),
  days: z.array(z.number().int().min(0).max(6)).min(1),
  open: z.number().int().min(0).max(1439),
  close: z.number().int().min(1).max(1440),
  revenueBasis: z.enum(["collected", "billed"]),
  taxRatePct: z.number().min(0).max(50),
  dataChoice: z.enum(["sample", "import", "empty"]),
});

export async function completeOnboarding(payload: unknown): Promise<{ error: string } | void> {
  const auth = await requireAuth();
  if (!can(auth.role, "manage:settings")) return { error: "Only owners and admins can set up a clinic." };
  const parsed = schema.safeParse(payload);
  if (!parsed.success) return { error: "Some details are missing or invalid: " + parsed.error.issues.map((i) => i.path.join(".")).join(", ") };
  const d = parsed.data;
  if (d.close <= d.open) return { error: "Closing time must be after opening time." };
  const region = REGIONS[d.country];
  const tz = d.country === "IN" ? "Asia/Kolkata" : US_TIMEZONES.includes(d.timezone) ? d.timezone : region.timezone;

  await prisma.organisation.update({ where: { id: auth.organisationId }, data: { name: d.organisation } });
  const hours = Object.fromEntries(d.days.map((wd) => [String(wd), [[d.open, d.close]]]));
  const clinic = await prisma.clinic.create({
    data: {
      organisationId: auth.organisationId, name: d.clinicName, specialty: d.specialty, country: d.country, currency: region.currency, locale: region.locale,
      timezone: tz, dateFormat: region.dateFormat, revenueBasis: d.revenueBasis, taxRatePct: d.taxRatePct,
      settings: { alerts: { revenueDropPct: 10, cancellationRatePct: 12, utilisationMinPct: 50, outstandingPct: 8 } },
    },
  });
  const branchIds: string[] = [];
  for (const b of d.branches) branchIds.push((await prisma.branch.create({ data: { clinicId: clinic.id, name: b, city: d.city || null, hours } })).id);
  await prisma.doctor.createMany({ data: d.doctors.map((name, i) => ({ clinicId: clinic.id, name, branchId: branchIds[i % branchIds.length], schedule: hours })) });
  await prisma.service.createMany({ data: d.services.map((s) => ({ clinicId: clinic.id, name: s.name, category: s.category, price: s.price.toFixed(2), durationMin: s.durationMin, followUpDays: s.followUpDays })), skipDuplicates: true });
  const channels = [["Google Search", "google_search"], ["Google Maps", "google_maps"], ["Website", "website"], ["Instagram", "instagram"], ["Facebook", "facebook"], ["Referral", "referral"], ["Walk-in", "walk_in"], ["Existing patient", "existing"], ["Online ads", "online_ads"], ["Offline ads", "offline_ads"], ["Other", "other"]];
  await prisma.channel.createMany({ data: channels.map(([name, kind]) => ({ clinicId: clinic.id, name, kind })) });
  await prisma.session.update({ where: { id: auth.sessionId }, data: { clinicId: clinic.id } });
  await audit(clinic.id, auth.user.id, "clinic.create", "clinic", clinic.id);

  if (d.dataChoice === "sample") {
    // Sample data goes into a SEPARATE demo clinic - never mixed with the real clinic's data.
    const demoId = await seedDemoClinic(prisma, auth.organisationId);
    await prisma.session.update({ where: { id: auth.sessionId }, data: { clinicId: demoId } });
    redirect("/dashboard");
  }
  redirect(d.dataChoice === "import" ? "/import" : "/dashboard");
}
