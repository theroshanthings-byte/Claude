import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Stat, SectionTitle, Table } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { Funnel, BarList } from "@/components/bars";

export default async function JourneyPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds } = await loadPage(sp);
  const f = s.cur.funnel;
  const a = s.cur.appts;
  const paid = s.cur.rev.count; // bills raised
  return (
    <div>
      <PageHeader title="Patient Journey" subtitle="From first enquiry to payment and follow-up. Each bar shows how many people reached that stage, and the % carried over from the stage before." actions={<PeriodPicker branches={ds.branches} />} />
      <Card>
        <h2 className="mb-1 font-semibold">Enquiry journey</h2>
        <p className="mb-4 text-xs text-slate-500">Stages 1–3 follow enquiries received in the period. The second chart counts appointments that were due in the period (past and not cancelled), how many were attended, and bills raised. These are not one single group of people: a bill can belong to a visit just before the period.</p>
        <Funnel steps={[
          { label: "Enquiry received", value: f.total },
          { label: "Contacted", value: f.contacted },
          { label: "Appointment booked", value: f.booked },
        ]} />
        <div className="mt-6" />
        <Funnel steps={[
          { label: "Appointments due", value: Math.max(0, a.booked - a.cancelled - a.upcoming) },
          { label: "Attended", value: a.completed },
          { label: "Bills raised", value: paid },
        ]} />
      </Card>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Enquiry → booking" value={fmt.pct(f.enquiryToBooking)} unavailable={f.enquiryToBooking === null} />
        <Stat label="Booking → attendance" value={fmt.pct(f.bookingToAttendance)} unavailable={f.bookingToAttendance === null} help="Attended ÷ confirmed appointments." />
        <Stat label="Consultation → recommended service" value={fmt.pct(f.consultationToService)} unavailable={f.consultationToService === null} help="Where a further service was recommended, the share of patients who chose to go ahead. Declining is the patient's right; this is not a sales target." />
        <Stat label="Missed appointments" value={fmt.pct(a.missedRate)} unavailable={a.missedRate === null} />
      </div>
      <SectionTitle hint="Opportunities to follow up — not patients to pressure">Lost opportunities</SectionTitle>
      <div className="grid gap-4 2xl:grid-cols-2">
        <Card>
          <Table head={["Where people dropped out", "Count"]} align={["left", "right"]} rows={[
            ["Enquired but never booked (lost)", f.lost],
            ["Enquired, still waiting for follow-up", f.open],
            ["Booked but did not attend", a.noShow],
            ["Booked then cancelled", a.cancelled],
            ["Bills not fully paid", fmt.money(s.cur.rev.outstanding)],
          ]} />
          <p className="mt-3 text-xs text-slate-500">Patients who declined a recommended treatment, or for whom treatment was not clinically appropriate, are not counted as lost opportunities.</p>
        </Card>
        <Card>
          <h3 className="mb-3 text-sm font-medium">Why enquiries were lost</h3>
          {f.lostReasons.length ? <BarList items={f.lostReasons.map(([r, c]) => ({ label: r, value: c }))} /> : <p className="text-sm text-slate-500">No lost enquiries recorded.</p>}
        </Card>
      </div>
    </div>
  );
}
