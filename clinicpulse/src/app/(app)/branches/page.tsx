import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Table, Badge, Empty } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";

export default async function BranchesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds, branchId } = await loadPage({ ...sp, branch: undefined });
  const best = s.branches.filter((b) => b.revenuePerHour).sort((a, b) => b.revenuePerHour!.comparedTo(a.revenuePerHour!))[0];
  return (
    <div>
      <PageHeader title="Branches" subtitle="Combined view of every location. Use the branch filter on any other page to see one branch on its own." actions={<PeriodPicker />} />
      {s.branches.length < 2 && <Empty title="Only one branch">Branch comparisons appear when you have two or more locations.</Empty>}
      <Card>
        <Table head={["Branch", "Revenue", "vs previous", "Expenses", "Profit after branch costs", "Enquiries", "Booked %", "Completed", "Missed", "Time used", "Revenue / available hour", ""]}
          align={["left", "right", "right", "right", "right", "right", "right", "right", "right", "right", "right", "left"]}
          rows={s.branches.map((b) => [b.name, fmt.money(b.revenue), b.growth === null ? "—" : `${b.growth}%`, fmt.money(b.expenses), fmt.money(b.profit), b.enquiries, fmt.pct(b.conversion), b.completed, fmt.pct(b.missedRate), fmt.pct(b.utilisation), b.revenuePerHour ? fmt.money(b.revenuePerHour) : "—",
            best && b.revenuePerHour && b.id !== best.id && b.revenuePerHour.lt(best.revenuePerHour!.times(0.75)) ? <Badge key="a" tone="amber">Needs attention</Badge> : null])} />
        <p className="mt-3 text-xs text-slate-500">Branch expenses include only costs recorded against that branch; shared costs (e.g. central salaries) are not split, so branch profit is a partial view. {branchId ? "" : ""}</p>
      </Card>
      <Card className="mt-4">
        <h2 className="mb-2 font-semibold">Doctors by branch</h2>
        <Table head={["Branch", "Doctor", "Completed", "Time used", "Attributed revenue"]} align={["left", "left", "right", "right", "right"]}
          rows={s.doctors.map((d) => [ds.branches.find((b) => b.id === d.branchId)?.name ?? "—", d.name, d.completed, fmt.pct(d.utilisation), fmt.money(d.revenue)])} />
      </Card>
    </div>
  );
}
