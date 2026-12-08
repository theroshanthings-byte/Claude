import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Brand } from "@/components/nav";
import { Wizard } from "./wizard";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const auth = await requireAuth();
  const org = await prisma.organisation.findUniqueOrThrow({ where: { id: auth.organisationId } });
  return (
    <main className="mx-auto max-w-xl p-4 py-10">
      <div className="mb-6 flex justify-center"><Brand /></div>
      <Wizard orgName={org.name} />
      <p className="mt-4 text-center text-xs text-slate-500">ClinicPulse stores business data only — no diagnoses, clinical notes, prescriptions or images.</p>
    </main>
  );
}
