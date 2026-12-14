import { prisma } from "@/lib/db";
import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Stat, Table, FormCard, Field, Select, inputCls, SectionTitle } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { BarList } from "@/components/bars";
import { EXPENSE_CATEGORIES, label } from "@/lib/constants";
import { addExpense, deleteExpense } from "../data-actions";
import { can } from "@/lib/rbac";

export default async function ExpensesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds, clinic, auth, period } = await loadPage(sp, "view:financials");
  const e = s.cur.exp;
  const rows = await prisma.expense.findMany({ where: { clinicId: clinic.id, deletedAt: null, date: { gte: period.current.start, lt: period.current.end } }, orderBy: { date: "desc" }, take: 100 });
  const edit = can(auth.role, "edit:data");
  return (
    <div>
      <PageHeader title="Expenses" subtitle="Where your money goes. Fixed costs stay the same whether you see 10 patients or 100; variable costs rise with activity. Recurring monthly fixed costs (rent, salaries) are spread evenly across their month in the totals; the records below show what was actually billed." actions={<PeriodPicker branches={ds.branches} />} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total expenses" value={fmt.money(e.total)} delta={s.expenseGrowth} goodWhenUp={false} unavailable={e.count === 0} />
        <Stat label="Fixed costs" value={fmt.money(e.fixed)} />
        <Stat label="Variable costs" value={fmt.money(e.variable)} />
        <Stat label="Still owed to suppliers" value={fmt.money(e.unpaid)} />
      </div>
      <SectionTitle>By category</SectionTitle>
      <Card><BarList items={[...e.byCategory.entries()].sort((a, b) => b[1].comparedTo(a[1])).map(([k, v]) => ({ label: label(k), value: v.toNumber(), display: fmt.money(v) }))} /></Card>
      <SectionTitle>Expense records</SectionTitle>
      <Card>
        <Table head={["Date", "Category", "Vendor", "Amount", "Paid", "Type", ""]} align={["left", "left", "left", "right", "right", "left", "left"]} rows={rows.map((x) => [
          fmt.date(x.date), label(x.category), x.vendor ?? "—", fmt.money(x.amount.toString()), fmt.money(x.paidAmount.toString()), `${x.isFixed ? "Fixed" : "Variable"}${x.isRecurring ? " · recurring" : ""}`,
          edit ? <form key="d" action={deleteExpense}><input type="hidden" name="id" value={x.id} /><button className="text-xs text-slate-500 hover:text-rose-700">Remove</button></form> : "",
        ])} />
      </Card>
      {edit && <div className="mt-6"><FormCard title="Record an expense" action={addExpense}>
        <Field label="Date"><input type="date" name="date" required className={inputCls} /></Field>
        <Field label="Category"><Select name="category" options={EXPENSE_CATEGORIES.map((c) => ({ id: c, name: label(c) }))} /></Field>
        <Field label="Vendor"><input name="vendor" className={inputCls} /></Field>
        <Field label="Branch"><Select name="branchId" options={ds.branches} empty="Shared / whole clinic" /></Field>
        <Field label={`Amount (${clinic.currency})`}><input name="amount" type="number" step="0.01" min="0" required className={inputCls} /></Field>
        <Field label="Paid so far"><input name="paidAmount" type="number" step="0.01" min="0" defaultValue={0} className={inputCls} /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isFixed" defaultChecked /> Fixed cost</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isRecurring" /> Recurring every month</label>
      </FormCard></div>}
    </div>
  );
}
