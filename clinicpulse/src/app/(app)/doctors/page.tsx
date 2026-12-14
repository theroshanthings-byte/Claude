import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Table } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";

export default async function DoctorsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds } = await loadPage(sp);
  const branch = new Map(ds.branches.map((b) => [b.id, b.name]));
  return (
    <div>
      <PageHeader title="Doctors & Staff" subtitle="Fair, operational comparisons based on each person's own scheduled hours. These numbers never measure clinical quality and should never be used to push treatments." actions={<PeriodPicker branches={ds.branches} />} />
      <Card>
        <Table head={["Doctor", "Branch", "Completed", "Attendance", "Missed", "Avg length", "Time used", "Unused hours", "Attributed revenue", "Revenue per available hour"]}
          align={["left", "left", "right", "right", "right", "right", "right", "right", "right", "right"]}
          rows={s.doctors.map((d) => [d.name, d.branchId ? branch.get(d.branchId) ?? "—" : "—", d.completed, fmt.pct(d.attendanceRate), fmt.pct(d.missedRate), d.avgDurationMin ? `${d.avgDurationMin} min` : "—", fmt.pct(d.utilisation), d.unusedHours ?? "—", fmt.money(d.revenue), d.revenuePerHour ? fmt.money(d.revenuePerHour) : "—"])} />
      </Card>
      <Card className="mt-4 text-sm text-slate-600">
        <h2 className="mb-1 font-semibold text-slate-900">Front desk & admin metrics</h2>
        <p>Enquiry response time and follow-up completion for receptionists and managers become available once staff log enquiry contact times (Enquiries page). Role-based metric selection is configurable per role in a future release; today all doctors are compared on the same operational measures.</p>
      </Card>
    </div>
  );
}
