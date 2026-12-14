import { loadPage, type SearchParams } from "@/lib/page";
import { prisma } from "@/lib/db";
import { Card, PageHeader, Stat, SectionTitle, Table, Empty } from "@/components/ui";
import { BarList } from "@/components/bars";

export default async function RetentionPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds, clinic } = await loadPage(sp);
  const r = s.retention;
  const codes = new Map((await prisma.patient.findMany({ where: { clinicId: clinic.id, id: { in: s.followUps.slice(0, 50).map((x) => x.patientId) } }, select: { id: true, code: true } })).map((p) => [p.id, p.code]));
  const svcName = new Map(ds.services.map((x) => [x.id, x.name]));
  // repeat engagement by service: share of patients with 2+ completed visits for that service
  const repeat = ds.services.map((svc) => {
    const byP = new Map<string, number>();
    for (const a of ds.appts) if (a.serviceId === svc.id && a.status === "COMPLETED" && a.patientId) byP.set(a.patientId, (byP.get(a.patientId) ?? 0) + 1);
    const total = byP.size;
    const rep = [...byP.values()].filter((n) => n > 1).length;
    return { label: svc.name, value: total ? Math.round((rep / total) * 100) : 0, note: `${total} patients` };
  }).sort((a, b) => b.value - a.value);
  return (
    <div>
      <PageHeader title="Patient Retention" subtitle="Do patients come back? Measured on groups of new patients so the numbers are fair. Follow-up intervals are set by your clinic — not every patient needs another visit." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Came back within 90 days" value={fmt.pct(r.rate)} unavailable={r.rate === null} help="Patients whose first visit was 3–9 months ago: the share with another completed visit within 90 days of their first. Every patient in the group had a full 90 days to return." />
        <Stat label="Patients in this group" value={r.cohort} sub={<span>{r.retained} returned</span>} />
        <Stat label="New patients seen" value={s.cur.appts.newPatients} sub={<span>{s.period.label.toLowerCase()}</span>} />
        <Stat label="Returning patients seen" value={s.cur.appts.returningPatients} sub={<span>{s.period.label.toLowerCase()}</span>} />
      </div>
      <SectionTitle hint="% of each service's patients with 2 or more completed visits">Services with repeat visits</SectionTitle>
      <Card><BarList items={repeat} format={(v) => `${v}%`} /></Card>
      <SectionTitle hint="For a clinician to review — ClinicPulse never contacts patients">Follow-ups past due</SectionTitle>
      <Card>
        {s.followUps.length === 0 ? <Empty title="No overdue follow-ups">Either none are due or follow-up intervals are not set on your services.</Empty> : (
          <Table head={["Patient ID", "Last service", "Last visit", "Follow-up was due", "Days overdue"]} align={["left", "left", "left", "left", "right"]}
            rows={s.followUps.slice(0, 50).map((x) => [codes.get(x.patientId) ?? "—", svcName.get(x.serviceId) ?? "—", fmt.date(x.lastVisit), fmt.date(x.dueDate), x.daysOverdue])} />
        )}
        <p className="mt-3 text-xs text-slate-500">Shows {Math.min(50, s.followUps.length)} of {s.followUps.length}. A doctor should decide whether each patient needs contact. Messages are not sent automatically.</p>
      </Card>
    </div>
  );
}
