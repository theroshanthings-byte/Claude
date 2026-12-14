import { prisma } from "@/lib/db";
import { loadContext } from "@/lib/page";
import { Card, PageHeader, FormCard, Field, inputCls, Badge, Empty } from "@/components/ui";
import { addCompetitor, deleteCompetitor } from "../data-actions";
import { can } from "@/lib/rbac";

export default async function CompetitorsPage() {
  const { auth, clinic } = await loadContext("view:dashboard");
  const list = await prisma.competitor.findMany({ where: { clinicId: clinic.id }, orderBy: { name: "asc" } });
  const edit = can(auth.role, "edit:data");
  const anyIllustrative = list.some((c) => c.isIllustrative);
  return (
    <div>
      <PageHeader title="Competitors" subtitle="Your own notes on nearby clinics. ClinicPulse does not scrape websites or review sites; everything here is entered by your team." />
      {anyIllustrative && <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Entries marked <strong>Illustrative</strong> are fictional examples for the demo. They are not real clinics and their ratings are invented.</div>}
      {list.length === 0 && <Empty title="No competitors yet">Add the clinics patients compare you with, and note their pricing and positioning.</Empty>}
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((c) => (
          <Card key={c.id}>
            <div className="flex items-start justify-between gap-2">
              <div><div className="font-semibold">{c.name}</div><div className="text-xs text-slate-500">{[c.location, c.specialty].filter(Boolean).join(" · ")}</div></div>
              <div className="flex items-center gap-2">{c.isIllustrative && <Badge tone="amber">Illustrative</Badge>}{c.reviewRating !== null && <span className="text-sm">{c.reviewRating.toString()}★{c.reviewCount !== null ? ` (${c.reviewCount})` : ""}</span>}</div>
            </div>
            <dl className="mt-3 space-y-1 text-sm">
              {([["Services", c.services], ["Pricing", c.pricingNotes], ["Positioning", c.positioning], ["Strengths", c.strengths], ["Weaknesses", c.weaknesses]] as const).filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[90px_1fr] gap-2"><dt className="text-slate-500">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            {edit && <form action={deleteCompetitor} className="mt-3"><input type="hidden" name="id" value={c.id} /><button className="text-xs text-slate-500 hover:text-rose-700">Remove</button></form>}
          </Card>
        ))}
      </div>
      {edit && <div className="mt-6"><FormCard title="Add a competitor" action={addCompetitor}>
        <Field label="Name"><input name="name" required minLength={2} className={inputCls} /></Field>
        <Field label="Location"><input name="location" className={inputCls} /></Field>
        <Field label="Specialty"><input name="specialty" className={inputCls} /></Field>
        <Field label="Website"><input name="website" className={inputCls} /></Field>
        <Field label="Review rating (0–5)"><input name="reviewRating" type="number" step="0.1" min="0" max="5" className={inputCls} /></Field>
        <Field label="Number of reviews"><input name="reviewCount" type="number" min="0" className={inputCls} /></Field>
        <Field label="Services"><input name="services" className={inputCls} /></Field>
        <Field label="Pricing notes"><input name="pricingNotes" className={inputCls} /></Field>
        <Field label="Positioning"><input name="positioning" className={inputCls} /></Field>
        <Field label="Strengths"><input name="strengths" className={inputCls} /></Field>
        <Field label="Weaknesses"><input name="weaknesses" className={inputCls} /></Field>
      </FormCard></div>}
    </div>
  );
}
