import { prisma } from "@/lib/db";
import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Stat, SectionTitle, Table, FormCard, Field, Select, inputCls, Badge } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { BarList } from "@/components/bars";
import { demandByHour } from "@/lib/analytics/metrics";
import { WEEKDAYS } from "@/lib/constants";
import { addAppointment, updateAppointmentStatus } from "../data-actions";
import { can } from "@/lib/rbac";

export default async function AppointmentsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds, clinic, auth, period } = await loadPage(sp);
  const a = s.cur.appts;
  const u = s.cur.util;
  const hours = demandByHour(ds.appts, period.current, clinic.timezone);
  const busy = hours.map((v, h) => ({ h, v })).filter((x) => x.v > 0);
  const peak = [...busy].sort((x, y) => y.v - x.v)[0];
  const quiet = [...busy].sort((x, y) => x.v - y.v)[0];
  const revPerHour = u.available > 0 ? s.cur.revenue.div(u.available / 60) : null;
  const edit = can(auth.role, "edit:data");
  const upcoming = await prisma.appointment.findMany({ where: { clinicId: clinic.id, scheduledAt: { gte: new Date(Date.now() - 7 * 86400000) }, status: { in: ["BOOKED", "CONFIRMED"] } }, include: { doctor: true, service: true }, orderBy: { scheduledAt: "asc" }, take: 30 });
  const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;
  return (
    <div>
      <PageHeader title="Appointments & Capacity" subtitle="How much of your available appointment time is being used, based on each doctor's configured working hours. This is business intelligence, not a booking system." actions={<PeriodPicker branches={ds.branches} />} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="How much appointment time is used?" value={fmt.pct(u.pct)} unavailable={u.pct === null} help="Minutes of completed appointments ÷ minutes doctors were scheduled to work (past days in this period)." sub={<span>{Math.round(u.occupied / 60)} of {Math.round(u.available / 60)} hours</span>} />
        <Stat label="Completed" value={a.completed} sub={<span>of {a.booked} booked · {a.upcoming} upcoming</span>} />
        <Stat label="Missed (no-show)" value={fmt.pct(a.missedRate)} unavailable={a.missedRate === null} sub={<span>{a.noShow} appointments</span>} />
        <Stat label="Cancelled" value={fmt.pct(a.cancellationRate)} unavailable={a.cancellationRate === null} sub={<span>{a.cancelled} appointments</span>} />
        <Stat label="Revenue per available hour" value={revPerHour ? fmt.money(revPerHour) : "—"} unavailable={!revPerHour} help="Revenue ÷ hours doctors were available." />
        <Stat label="Average appointment length" value={a.avgDurationMin === null ? "—" : `${a.avgDurationMin} min`} unavailable={a.avgDurationMin === null} />
        <Stat label="Busiest hour" value={peak ? hh(peak.h) : "—"} unavailable={!peak} sub={peak ? <span>{peak.v} appointments</span> : null} />
        <Stat label="Quietest working hour" value={quiet ? hh(quiet.h) : "—"} unavailable={!quiet} sub={quiet ? <span>{quiet.v} appointments</span> : null} />
      </div>
      <SectionTitle hint="Below 50% usually means more availability than demand">Time used by weekday</SectionTitle>
      <Card><BarList items={s.weekdayUtil.filter((w) => w.available > 0).map((w) => ({ label: WEEKDAYS[w.weekday], value: w.pct ?? 0, display: `${w.pct ?? "—"}%`, note: `${Math.round(w.available / 60)} h available` }))} /></Card>
      <SectionTitle>Doctors with unused time</SectionTitle>
      <Card>
        <Table head={["Doctor", "Time used", "Available hours", "Unused hours"]} align={["left", "right", "right", "right"]}
          rows={[...s.doctors].sort((x, y) => (x.utilisation ?? 0) - (y.utilisation ?? 0)).map((d) => [d.name, fmt.pct(d.utilisation), d.availableHours, d.unusedHours ?? "—"])} />
      </Card>
      <SectionTitle hint="Next appointments not yet completed">Update appointment status</SectionTitle>
      <Card>
        <Table head={["When", "Doctor", "Service", "Status", edit ? "Change" : ""]} rows={upcoming.map((x) => [
          fmt.date(x.scheduledAt), x.doctor?.name ?? "—", x.service?.name ?? "—", <Badge key="b">{x.status.toLowerCase()}</Badge>,
          edit ? <form key="f" action={updateAppointmentStatus} className="flex gap-1"><input type="hidden" name="id" value={x.id} /><select name="status" defaultValue={x.status} className="rounded border border-slate-300 px-1.5 py-1 text-xs" aria-label="Status"><option>BOOKED</option><option>CONFIRMED</option><option>COMPLETED</option><option>CANCELLED</option><option value="NO_SHOW">NO_SHOW</option></select><button className="rounded border border-slate-300 px-2 py-1 text-xs">Save</button></form> : "",
        ])} />
      </Card>
      {edit && (
        <div className="mt-6">
          <FormCard title="Add an appointment" action={addAppointment}>
            <Field label="Date & time"><input type="datetime-local" name="scheduledAt" required className={inputCls} /></Field>
            <Field label="Doctor"><Select name="doctorId" options={ds.doctors} empty="Not set" /></Field>
            <Field label="Service"><Select name="serviceId" options={ds.services} empty="Not set" /></Field>
            <Field label="Branch"><Select name="branchId" options={ds.branches} empty="Not set" /></Field>
            <Field label="Patient ID (business reference only)" hint="e.g. P-0123. No names or health details."><input name="patientCode" className={inputCls} /></Field>
            <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" name="isNewPatient" /> New patient</label>
          </FormCard>
        </div>
      )}
    </div>
  );
}
