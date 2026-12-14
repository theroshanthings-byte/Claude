import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { PageHeader, Card, Table, SectionTitle, Badge } from "@/components/ui";

type Ent = { maxClinics?: number; maxBranches?: number; maxDoctors?: number; features?: string[] };

export default async function OrganisationPage() {
  const auth = await requireAuth();
  const org = await prisma.organisation.findUniqueOrThrow({ where: { id: auth.organisationId }, include: { plan: true, clinics: { where: { deletedAt: null }, include: { _count: { select: { branches: true, doctors: true } } }, orderBy: { createdAt: "asc" } } } });
  const plans = await prisma.plan.findMany();
  const ent = org.plan.entitlements as Ent;
  return (
    <div>
      <PageHeader title="Organisation" subtitle={`${org.name} · ${org.clinics.length} clinic(s)`} />
      <div className="grid gap-4 2xl:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Current plan: {org.plan.name}</h2>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li>Clinics: up to {ent.maxClinics ?? "—"}</li><li>Branches per clinic: up to {ent.maxBranches ?? "—"}</li><li>Doctors per clinic: up to {ent.maxDoctors ?? "—"}</li>
          </ul>
          <p className="mt-3 text-xs text-slate-500">Billing is not connected in this version. Plans are shown for information; no payment is taken.</p>
        </Card>
        <Card>
          <h2 className="font-semibold">Clinics</h2>
          <Table head={["Clinic", "Branches", "Doctors", ""]} rows={org.clinics.map((c) => [<span key="n">{c.name} {c.isDemo && <Badge tone="amber">Demo</Badge>}</span>, c._count.branches, c._count.doctors, ""])} />
          <Link href="/onboarding" className="mt-3 inline-block text-sm font-medium text-brand-700 hover:underline">+ Add a clinic</Link>
        </Card>
      </div>
      <SectionTitle>Plans</SectionTitle>
      <Card><Table head={["Plan", "Clinics", "Branches", "Doctors", "Includes"]} rows={plans.map((p) => { const e = p.entitlements as Ent; return [p.name + (p.key === org.planKey ? " (current)" : ""), e.maxClinics ?? "—", e.maxBranches ?? "—", e.maxDoctors ?? "—", (e.features ?? []).join(", ")]; })} /></Card>
    </div>
  );
}
