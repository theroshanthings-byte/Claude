import Decimal from "decimal.js";
import { prisma } from "@/lib/db";
import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Stat, SectionTitle, Table, FormCard, Field, Select, inputCls, DataLabel } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { BarList } from "@/components/bars";
import { lastNMonths, monthlySeries } from "@/lib/analytics/metrics";
import { forecastNext30 } from "@/lib/analytics/forecast";
import { D } from "@/lib/money";
import { addTransaction, updateTransaction } from "../data-actions";
import { can } from "@/lib/rbac";

export default async function RevenuePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds, clinic, auth, period } = await loadPage(sp, "view:financials");
  const r = s.cur.rev;
  const months = lastNMonths(new Date(), clinic.timezone, 4).slice(0, 3); // last 3 FULL months
  const series = monthlySeries(ds.txns, ds.expenses, clinic.timezone, months);
  const now = Date.now();
  const priceOf = new Map(ds.services.map((x) => [x.id, D(x.price)]));
  const booked = ds.appts.filter((a) => a.scheduledAt.getTime() >= now && a.scheduledAt.getTime() < now + 30 * 86400000 && (a.status === "BOOKED" || a.status === "CONFIRMED")).reduce((acc, a) => acc.plus(a.serviceId ? priceOf.get(a.serviceId) ?? 0 : 0), new Decimal(0));
  const fc = forecastNext30(series.map((m) => (s.basis === "collected" ? m.collected : m.billed)), booked);
  const pending = await prisma.transaction.findMany({ where: { clinicId: clinic.id, deletedAt: null, date: { gte: period.current.start, lt: period.current.end } }, include: { service: true }, orderBy: { date: "desc" }, take: 200 });
  const unpaid = pending.filter((t) => D(t.gross).minus(D(t.discount)).plus(D(t.tax)).gt(D(t.paid))).slice(0, 25);
  const edit = can(auth.role, "edit:data");
  const chName = new Map(ds.channels.map((c) => [c.id, c.name]));
  return (
    <div>
      <PageHeader title="Revenue" subtitle={`Where your revenue comes from. Main figures use the ${s.basis} basis, after discounts and refunds, excluding tax. Revenue is not profit.`} actions={<PeriodPicker branches={ds.branches} />} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Billed (net)" value={fmt.money(r.billed)} help="Gross charges − discounts − refunds, before tax." />
        <Stat label="Collected" value={fmt.money(r.collected)} help="Payments received, excluding the tax share, minus refunds." delta={s.revenueGrowth} />
        <Stat label="Still to collect" value={fmt.money(r.outstanding)} sub={<span>Collected {fmt.pct(s.cur.collectionRate)} of billed</span>} />
        <Stat label="Discounts · Refunds · Tax" value={<span className="text-base">{fmt.money(r.discounts)} · {fmt.money(r.refunds)} · {fmt.money(r.taxes)}</span>} help="Tax is collected for the government and is never counted as revenue." />
      </div>
      <SectionTitle hint="Next 30 days">Revenue forecast <DataLabel kind="estimate" /></SectionTitle>
      <Card>
        {!fc ? <p className="text-sm text-slate-500">Not enough data: at least 2 full months of revenue are needed.</p> : (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid grid-cols-3 gap-3 text-center">
              {[["Conservative", fc.conservative], ["Expected", fc.expected], ["Optimistic", fc.optimistic]].map(([l, v]) => (
                <div key={l as string} className="rounded-xl bg-slate-50 p-3"><div className="text-xs text-slate-500">{l as string}</div><div className="mt-1 font-semibold num">{fmt.money(v as Decimal)}</div></div>
              ))}
              <div className="col-span-3 text-xs text-slate-500">Confidence: <strong>{fc.confidence}</strong> · Already booked: {fmt.money(fc.bookedValue)}</div>
            </div>
            <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600">{fc.assumptions.map((a) => <li key={a}>{a}</li>)}<li>This is a prediction, not guaranteed revenue.</li></ul>
          </div>
        )}
      </Card>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card><h2 className="mb-3 font-semibold">By service</h2><BarList items={s.services.filter((x) => x.revenue.gt(0)).map((x) => ({ label: x.name, value: x.revenue.toNumber(), display: fmt.money(x.revenue) }))} /></Card>
        <Card><h2 className="mb-3 font-semibold">By doctor</h2><BarList items={s.doctors.map((x) => ({ label: x.name, value: x.revenue.toNumber(), display: fmt.money(x.revenue) }))} /></Card>
        <Card><h2 className="mb-3 font-semibold">By branch</h2><BarList items={s.branches.map((x) => ({ label: x.name, value: x.revenue.toNumber(), display: fmt.money(x.revenue) }))} /></Card>
        <Card><h2 className="mb-3 font-semibold">By patient source</h2><BarList items={s.channels.filter((x) => x.revenue.gt(0)).sort((a, b) => b.revenue.comparedTo(a.revenue)).map((x) => ({ label: chName.get(x.channelId) ?? "—", value: x.revenue.toNumber(), display: fmt.money(x.revenue) }))} /></Card>
        <Card><h2 className="mb-3 font-semibold">New vs returning patients</h2><BarList items={[{ label: "New patients", value: s.newVsReturning.newRevenue.toNumber(), display: fmt.money(s.newVsReturning.newRevenue) }, { label: "Returning patients", value: s.newVsReturning.returningRevenue.toNumber(), display: fmt.money(s.newVsReturning.returningRevenue) }]} /></Card>
      </div>
      <SectionTitle hint="Record payments and refunds">Bills not fully paid</SectionTitle>
      <Card>
        <Table head={["Date", "Service", "Bill total", "Paid", edit ? "Update paid / refund" : ""]} rows={unpaid.map((t) => [
          fmt.date(t.date), t.service?.name ?? "—", fmt.money(D(t.gross).minus(D(t.discount)).plus(D(t.tax))), fmt.money(t.paid.toString()),
          edit ? <form key="f" action={updateTransaction} className="flex gap-1"><input type="hidden" name="id" value={t.id} /><input name="paid" type="number" step="0.01" min="0" defaultValue={t.paid.toString()} className="w-24 rounded border border-slate-300 px-1.5 py-1 text-xs" aria-label="Paid" /><input name="refund" type="number" step="0.01" min="0" defaultValue={t.refund.toString()} className="w-20 rounded border border-slate-300 px-1.5 py-1 text-xs" aria-label="Refund" /><button className="rounded border border-slate-300 px-2 py-1 text-xs">Save</button></form> : "",
        ])} />
        {unpaid.length === 0 && <p className="text-sm text-slate-500">All bills in this period are paid.</p>}
      </Card>
      {edit && <div className="mt-6"><FormCard title="Record a bill" action={addTransaction}>
        <Field label="Date"><input type="date" name="date" required className={inputCls} /></Field>
        <Field label="Service"><Select name="serviceId" options={ds.services} empty="Not set" /></Field>
        <Field label="Doctor"><Select name="doctorId" options={ds.doctors} empty="Not set" /></Field>
        <Field label="Branch"><Select name="branchId" options={ds.branches} empty="Not set" /></Field>
        <Field label="Patient source"><Select name="channelId" options={ds.channels} empty="Unknown" /></Field>
        <Field label={`Charge before discount (${clinic.currency})`}><input name="gross" type="number" step="0.01" min="0" required className={inputCls} /></Field>
        <Field label="Discount"><input name="discount" type="number" step="0.01" min="0" defaultValue={0} className={inputCls} /></Field>
        <Field label="Tax"><input name="tax" type="number" step="0.01" min="0" defaultValue={0} className={inputCls} /></Field>
        <Field label="Amount paid so far"><input name="paid" type="number" step="0.01" min="0" defaultValue={0} className={inputCls} /></Field>
        <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" name="isNewPatient" /> New patient</label>
      </FormCard></div>}
    </div>
  );
}
