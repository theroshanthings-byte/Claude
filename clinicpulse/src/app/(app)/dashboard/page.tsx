import { prisma } from "@/lib/db";
import { syncAlerts } from "@/lib/alerts";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { loadPage, qs, type SearchParams } from "@/lib/page";
import { Card, PageHeader, SectionTitle, Stat, Badge, PRIORITY_TONE, DataLabel, InfoTip } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { MoneyBars } from "@/components/charts";
import { lastNMonths, monthlySeries } from "@/lib/analytics/metrics";
import { resolvePeriod } from "@/lib/periods";
import { buildSnapshot } from "@/lib/analytics/snapshot";
import { topFactors } from "@/lib/analytics/health";

export default async function Dashboard({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { clinic, ds, snap: s, fmt, recs, health, branchId } = await loadPage(sp);
  if (!branchId) await syncAlerts(prisma, ds).catch(() => 0); // keep the bell count current; never block the dashboard
  const cur = s.cur;
  const months = lastNMonths(new Date(), clinic.timezone, 6);
  const series = monthlySeries(ds.txns, ds.expenses, clinic.timezone, months).map((m) => ({
    label: new Date(m.month + "-15").toLocaleString(clinic.locale, { month: "short" }),
    Collected: Number(m.collected.toFixed(0)),
    Expenses: Number(m.expenses.toFixed(0)),
  }));
  // Fixed "this month vs last month" figures, independent of the selected period
  const thisMonth = buildSnapshot(ds, resolvePeriod("month", clinic.timezone));
  const lastMonth = buildSnapshot(ds, resolvePeriod("last_month", clinic.timezone));
  const h = health.current;
  const hp = health.previous;
  const factors = topFactors(h);
  const topService = s.services[0];
  const topDoctor = s.doctors[0];
  const topBranch = s.branches[0];
  const topChannel = [...s.channels].sort((a, b) => b.revenue.comparedTo(a.revenue))[0];
  const q = qs(sp);
  const basisLabel = s.basis === "collected" ? "collected (money received)" : "billed";

  return (
    <div>
      {sp.denied && <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="status">You don&apos;t have access to that page. Ask your clinic owner or admin if you need it.</div>}
      <PageHeader
        title={`Good to see you. Here's ${clinic.name} at a glance.`}
        subtitle={`${s.period.label} compared with the previous equivalent period. Revenue figures use the ${basisLabel} basis and exclude tax.`}
        actions={<PeriodPicker branches={ds.branches} />}
      />

      {/* Health score + top actions */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex items-center gap-1.5 text-sm text-slate-600">Clinic Health Score <InfoTip text="A business performance score from 0-100 built from five areas: finances, enquiries, retention, use of appointment time and revenue growth. It is NOT a measure of clinical quality." /></div>
          {h.score === null ? (
            <p className="mt-3 text-lg font-medium text-slate-400">Not enough data</p>
          ) : (
            <div className="mt-2 flex items-end gap-3">
              <span className="text-5xl font-semibold tracking-tight num">{h.score}</span>
              <span className="mb-1.5 text-sm text-slate-500">/ 100</span>
              {hp.score !== null && (
                <Badge tone={h.score >= hp.score ? "emerald" : "rose"}>{h.score >= hp.score ? "Improving" : "Declining"} · was {hp.score}</Badge>
              )}
            </div>
          )}
          <div className="mt-4 space-y-1.5 text-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Holding the score back</p>
            {factors.map((f) => (
              <div key={f.key} className="flex justify-between"><span className="text-slate-700">{f.label}</span><span className="num text-slate-500">{f.score}/20</span></div>
            ))}
          </div>
          <Link href={`/health${q}`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-700">How this is calculated <ArrowRight className="h-4 w-4" /></Link>
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-medium text-slate-900">What to focus on next</div>
            <Link href={`/advisor${q}`} className="text-sm font-medium text-brand-700">All {recs.length} recommendations</Link>
          </div>
          {recs.length === 0 ? (
            <p className="text-sm text-slate-500">{ds.txns.length + ds.appts.length + ds.enqs.length === 0 ? <>Not enough data yet. <Link href="/import" className="text-brand-700 underline">Import</Link> or enter appointments, bills and enquiries to get recommendations.</> : "No issues found in the available data for this period."}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recs.slice(0, 3).map((r) => (
                <li key={r.key} className="py-3 first:pt-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={PRIORITY_TONE[r.priority]}>{r.priority}</Badge>
                    <span className="font-medium text-slate-900">{r.title}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{r.problem}</p>
                  {r.impact?.amount && <p className="mt-1 text-xs text-slate-500"><DataLabel kind="estimate" /> <span className="ml-1">Potential impact ≈ {fmt.money(r.impact.amount)}</span></p>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <SectionTitle hint="Revenue is what patients were charged or paid; profit is what's left after expenses.">Money</SectionTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Revenue" value={fmt.money(cur.revenue)} delta={s.revenueGrowth} help={`Total ${basisLabel} revenue after discounts and refunds, excluding tax.`} unavailable={cur.rev.count === 0} href={`/revenue${q}`} />
        <Stat label="Expenses" value={fmt.money(cur.exp.total)} delta={s.expenseGrowth} goodWhenUp={false} help="All operating expenses recorded in this period." unavailable={cur.exp.count === 0} href={`/expenses${q}`} />
        <Stat label="Operating profit" value={cur.profit === null ? "—" : fmt.money(cur.profit)} sub={cur.margin !== null ? <span>Margin {cur.margin}%</span> : null} help="Revenue minus operating expenses. This is accounting profit for the period, not cash in the bank." unavailable={cur.profit === null} href={`/financial-health${q}`} />
        <Stat label="Money still to collect" value={fmt.money(cur.rev.outstanding)} goodWhenUp={false} help="Billed to patients but not yet paid (including tax)." sub={<span>Collected {fmt.pct(cur.collectionRate)} of billed</span>} />
        <Stat label="Revenue this month" value={fmt.money(thisMonth.cur.revenue)} sub={<span>so far</span>} />
        <Stat label="Revenue last month" value={fmt.money(lastMonth.cur.revenue)} delta={lastMonth.revenueGrowth} sub={<span>vs month before</span>} />
        <Stat label="Average revenue per visit" value={cur.avgRevenuePerCompleted ? fmt.money(cur.avgRevenuePerCompleted) : "—"} help={`${basisLabel} revenue ÷ completed appointments.`} unavailable={!cur.avgRevenuePerCompleted} />
        <Stat label="Billed vs collected" value={<span className="text-lg">{fmt.compact(cur.rev.billed)} / {fmt.compact(cur.rev.collected)}</span>} help="Net billed revenue (after discounts/refunds, before tax) compared with what has actually been received (excluding tax)." />
      </div>

      <SectionTitle>Patients</SectionTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="New enquiries" value={cur.funnel.total} delta={pctChange(cur.funnel.total, s.prev.funnel.total)} href={`/enquiries${q}`} />
        <Stat label="How many enquiries booked?" value={fmt.pct(cur.funnel.enquiryToBooking)} help="Booked enquiries ÷ all enquiries received in this period." unavailable={cur.funnel.enquiryToBooking === null} sub={<span>{cur.funnel.open} still open</span>} href={`/journey${q}`} />
        <Stat label="New patients seen" value={cur.appts.newPatients} delta={pctChange(cur.appts.newPatients, s.prev.appts.newPatients)} />
        <Stat label="Returning patients seen" value={cur.appts.returningPatients} delta={pctChange(cur.appts.returningPatients, s.prev.appts.returningPatients)} />
        <Stat label="Appointments" value={cur.appts.booked} sub={<span>{cur.appts.completed} completed · {cur.appts.upcoming} upcoming</span>} href={`/appointments${q}`} />
        <Stat label="Cancelled" value={cur.appts.cancelled} sub={<span>{fmt.pct(cur.appts.cancellationRate)} of bookings</span>} />
        <Stat label="Missed (no-show)" value={cur.appts.noShow} sub={<span>{fmt.pct(cur.appts.missedRate)} of confirmed</span>} help="Confirmed appointments the patient did not attend." />
        <Stat label="Patients who came back" value={fmt.pct(s.retention.rate)} help={`Of ${s.retention.cohort} patients whose first visit was 3-9 months ago, the share who returned within 90 days.`} unavailable={s.retention.rate === null} href={`/retention${q}`} />
      </div>

      <SectionTitle>Business overview</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Top service by revenue" value={<span className="text-lg">{topService?.transactions ? topService.name : "—"}</span>} sub={topService?.transactions ? <span>{fmt.money(topService.revenue)}</span> : null} href={`/services${q}`} />
        <Stat label="Highest revenue doctor" value={<span className="text-lg">{topDoctor?.revenue.gt(0) ? topDoctor.name : "—"}</span>} sub={<span>Attributed revenue, not a measure of clinical quality</span>} href={`/doctors${q}`} />
        <Stat label="Top location" value={<span className="text-lg">{topBranch?.revenue.gt(0) ? topBranch.name : "—"}</span>} sub={topBranch ? <span>{fmt.money(topBranch.revenue)}</span> : null} href={`/branches${q}`} />
        <Stat label="Top patient source" value={<span className="text-lg">{topChannel?.revenue.gt(0) ? topChannel.name : "—"}</span>} sub={topChannel ? <span>{fmt.money(topChannel.revenue)} attributed</span> : null} href={`/marketing${q}`} />
        <Stat label="Enquiries not converted" value={cur.funnel.open + cur.funnel.lost} sub={<span>{cur.funnel.open} open · {cur.funnel.lost} lost</span>} href={`/journey${q}`} />
        <Stat label="Money your clinic may be missing" value={fmt.money(recs.reduce((a, r) => (r.impact?.amount && r.area !== "Revenue" ? a + Number(r.impact.amount) : a), 0))} help="Sum of estimated impacts from recommendations (excludes outstanding bills and measured declines). An estimate, not a guarantee." sub={<DataLabel kind="estimate" />} href={`/advisor${q}`} />
      </div>

      <SectionTitle hint="Last 6 months, collected revenue vs expenses">Trend</SectionTitle>
      <Card>
        <MoneyBars data={series} keys={[{ key: "Collected", label: "Collected revenue", color: "#0f766e" }, { key: "Expenses", label: "Expenses", color: "#94a3b8" }]} currency={clinic.currency} locale={clinic.locale} />
      </Card>
    </div>
  );
}

function pctChange(a: number, b: number) {
  return b === 0 ? null : Math.round(((a - b) / b) * 1000) / 10;
}
