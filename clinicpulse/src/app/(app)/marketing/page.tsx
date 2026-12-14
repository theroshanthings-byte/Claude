import Decimal from "decimal.js";
import { prisma } from "@/lib/db";
import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Stat, SectionTitle, Table, FormCard, Field, Select, inputCls, Badge } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { addSpend, addChannel, addReview, markReviewResponded } from "../data-actions";
import { can } from "@/lib/rbac";

/** Template reply drafts. They are suggestions for staff to edit; ClinicPulse never posts them. No clinical content, no patient details. */
function draftReply(rating: number, clinicName: string) {
  if (rating >= 4) return `Thank you for taking the time to share your experience with ${clinicName}. We're glad our team could help, and we look forward to seeing you again.`;
  if (rating === 3) return `Thank you for your feedback. We're always trying to improve, and we'd welcome the chance to hear more. Please contact the clinic front desk so we can follow up.`;
  return `We're sorry your visit did not meet expectations. We take feedback seriously and would like to understand what happened. Please contact the clinic manager directly so we can look into it. (Do not discuss any patient details in public replies.)`;
}

const INTEGRATIONS = ["Google Business Profile", "Meta (Facebook / Instagram) Ads", "Google Ads", "Practo", "WhatsApp Business"];

export default async function MarketingPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds, clinic, auth } = await loadPage(sp);
  const reviews = await prisma.review.findMany({ where: { clinicId: clinic.id, responded: false }, orderBy: { date: "desc" }, take: 8 });
  const edit = can(auth.role, "edit:data");
  const rows = [...s.channels].sort((a, b) => b.revenue.comparedTo(a.revenue));
  const totalSpend = rows.reduce((a, c) => a.plus(c.spend), new Decimal(0));
  const totalNew = rows.reduce((a, c) => a + c.newPatients, 0);
  const cac = totalSpend.gt(0) && totalNew > 0 ? totalSpend.div(totalNew) : null;
  return (
    <div>
      <PageHeader title="Marketing & Reviews" subtitle="Which channels bring patients and revenue for the money spent. Revenue from a channel is not profit from it." actions={<PeriodPicker branches={ds.branches} />} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Marketing spend" value={fmt.money(totalSpend)} help="Spend overlapping the selected period, pro-rated by days." />
        <Stat label="Cost per new patient" value={cac ? fmt.money(cac) : "—"} unavailable={!cac} help="Marketing spend ÷ new patients who completed a visit." />
        <Stat label="Average review rating" value={s.reviews.average === null ? "—" : `${s.reviews.average} / 5`} unavailable={s.reviews.average === null} sub={`${s.reviews.total} reviews`} />
        <Stat label="Reviews answered" value={fmt.pct(s.reviews.responseRate)} sub={`${s.reviews.unresponded} waiting for a reply`} />
      </div>
      <SectionTitle hint="Selected period">Channel performance</SectionTitle>
      <Card>
        <Table head={["Channel", "Enquiries", "Booked %", "New patients", "Revenue", "Spend", "Cost / enquiry", "Cost / new patient", "Revenue per ₹/$ spent"]} align={["left", "right", "right", "right", "right", "right", "right", "right", "right"]}
          rows={rows.map((c) => [c.name, fmt.num(c.enquiries), fmt.pct(c.conversion), fmt.num(c.newPatients), fmt.money(c.revenue), c.spend.isZero() ? "—" : fmt.money(c.spend), c.costPerEnquiry ? fmt.money(c.costPerEnquiry) : "—", c.costPerPatient ? fmt.money(c.costPerPatient) : "—", c.revenueToSpend === null ? "—" : `${c.revenueToSpend}×`])} />
        <p className="mt-2 text-xs text-slate-500">"—" means no spend was recorded or there is not enough data. Patients are linked to the channel recorded when they first came.</p>
      </Card>
      <SectionTitle hint="Drafts only — ClinicPulse never posts replies">Reviews waiting for a reply</SectionTitle>
      <div className="grid gap-3 md:grid-cols-2">
        {reviews.length === 0 && <Card><p className="text-sm text-slate-500">No unanswered reviews.</p></Card>}
        {reviews.map((r) => (
          <Card key={r.id}>
            <div className="flex items-center justify-between text-sm"><span className="font-medium">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)} · <span className="capitalize">{r.platform}</span></span><span className="text-xs text-slate-500">{fmt.date(r.date)}</span></div>
            {r.text && <p className="mt-2 text-sm text-slate-700">“{r.text}”</p>}
            <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600"><div className="mb-1 font-medium text-slate-700">Suggested reply (edit before posting yourself)</div>{draftReply(r.rating, clinic.name)}</div>
            {edit && <form action={markReviewResponded} className="mt-2"><input type="hidden" name="id" value={r.id} /><button className="text-xs font-medium text-brand-700 hover:underline">Mark as replied</button></form>}
          </Card>
        ))}
      </div>
      <SectionTitle>Integrations</SectionTitle>
      <Card>
        <Table head={["Source", "Status"]} rows={INTEGRATIONS.map((n) => [n, <Badge key={n} tone="slate">Not connected · manual entry / CSV import</Badge>])} />
        <p className="mt-2 text-xs text-slate-500">Live connections need each platform&apos;s credentials and approval. Until then, enter data here or import a CSV. Nothing is sent to patients from ClinicPulse.</p>
      </Card>
      {edit && <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <FormCard title="Record marketing spend" action={addSpend}>
          <Field label="Channel"><Select name="channelId" options={ds.channels} /></Field>
          <Field label="Campaign name"><input name="campaign" required minLength={2} className={inputCls} /></Field>
          <Field label="From"><input type="date" name="periodStart" required className={inputCls} /></Field>
          <Field label="To"><input type="date" name="periodEnd" required className={inputCls} /></Field>
          <Field label={`Amount (${clinic.currency})`}><input type="number" name="amount" min="0" step="0.01" required className={inputCls} /></Field>
        </FormCard>
        <FormCard title="Record a review" action={addReview}>
          <Field label="Platform"><Select name="platform" options={["Google", "Practo", "Facebook", "Justdial", "Yelp", "Other"].map((x) => ({ id: x, name: x }))} /></Field>
          <Field label="Rating"><Select name="rating" options={[5, 4, 3, 2, 1].map((x) => ({ id: String(x), name: `${x} stars` }))} /></Field>
          <Field label="Date"><input type="date" name="date" required className={inputCls} /></Field>
          <Field label="Review text (no patient names)"><input name="text" maxLength={1000} className={inputCls} /></Field>
        </FormCard>
        <FormCard title="Add a patient source" action={addChannel}>
          <Field label="Name"><input name="name" required minLength={2} maxLength={60} className={inputCls} /></Field>
        </FormCard>
      </div>}
    </div>
  );
}
