import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Stat, SectionTitle, Table } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { BreakEvenCalculator } from "@/components/break-even";
import { MoneyBars } from "@/components/charts";
import { lastNMonths, monthlySeries } from "@/lib/analytics/metrics";

export default async function FinancialHealthPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds, clinic } = await loadPage(sp, "view:financials");
  const c = s.cur;
  const cashIn = c.rev.collected;
  const cashOut = c.exp.paid;
  const series = monthlySeries(ds.txns, ds.expenses, clinic.timezone, lastNMonths(new Date(), clinic.timezone, 6)).map((m) => ({ label: new Date(m.month + "-15").toLocaleString(clinic.locale, { month: "short" }), Revenue: Number(m.billed.toFixed(0)), Expenses: Number(m.expenses.toFixed(0)) }));
  return (
    <div>
      <PageHeader title="Financial Health" subtitle="Profit tells you whether the clinic earns more than it spends. Cash flow tells you whether money actually arrived in the bank. They are not the same." actions={<PeriodPicker branches={ds.branches} />} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={`Revenue (${s.basis})`} value={fmt.money(c.revenue)} delta={s.revenueGrowth} />
        <Stat label="Expenses" value={fmt.money(c.exp.total)} delta={s.expenseGrowth} goodWhenUp={false} />
        <Stat label="Operating profit" value={c.profit === null ? "—" : fmt.money(c.profit)} unavailable={c.profit === null} help="Recognised revenue − operating expenses." />
        <Stat label="Profit margin" value={fmt.pct(c.margin)} unavailable={c.margin === null} help="Operating profit ÷ revenue × 100." />
        <Stat label="Revenue needed to break even" value={s.breakEven ? fmt.money(s.breakEven) : "—"} unavailable={!s.breakEven} help="Fixed costs ÷ (1 − variable costs ÷ revenue)." />
        <Stat label="Fixed expenses" value={fmt.money(c.exp.fixed)} />
        <Stat label="Variable expenses" value={fmt.money(c.exp.variable)} />
        <Stat label="Collected vs billed" value={fmt.pct(c.collectionRate)} unavailable={c.collectionRate === null} />
      </div>
      <SectionTitle>Profit vs cash</SectionTitle>
      <Card>
        <Table head={["", "Accounting view (profit)", "Cash view (money moved)"]} align={["left", "right", "right"]} rows={[
          ["Money in", fmt.money(c.revenue) + ` (${s.basis})`, fmt.money(cashIn) + " received"],
          ["Money out", fmt.money(c.exp.total) + " expenses", fmt.money(cashOut) + " paid to suppliers"],
          ["Result", c.profit === null ? "—" : fmt.money(c.profit), fmt.money(cashIn.minus(cashOut))],
        ]} />
        <p className="mt-2 text-xs text-slate-500">Differences come from unpaid patient bills ({fmt.money(c.rev.outstanding)}) and unpaid supplier bills ({fmt.money(c.exp.unpaid)}). Accounting period and tax treatment are set in Settings.</p>
      </Card>
      <SectionTitle hint="Billed revenue vs expenses, last 6 months">Revenue vs expenses</SectionTitle>
      <Card><MoneyBars data={series} keys={[{ key: "Revenue", label: "Billed revenue", color: "#0f766e" }, { key: "Expenses", label: "Expenses", color: "#94a3b8" }]} currency={clinic.currency} locale={clinic.locale} /></Card>
      <SectionTitle>Break-even calculator</SectionTitle>
      <BreakEvenCalculator currency={clinic.currency} locale={clinic.locale} fixed={Number(c.exp.fixed.toFixed(0))} variablePct={c.revenue.gt(0) ? Math.round(c.exp.variable.div(c.revenue).times(100).toNumber()) : 30} avgBill={c.avgRevenuePerCompleted ? Number(c.avgRevenuePerCompleted.toFixed(0)) : 1000} />
    </div>
  );
}
