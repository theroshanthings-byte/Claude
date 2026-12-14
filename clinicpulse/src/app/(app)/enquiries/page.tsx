import { prisma } from "@/lib/db";
import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Stat, Table, Badge, FormCard, Field, Select, inputCls, Empty } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { addEnquiry, updateEnquiry } from "../data-actions";
import { can } from "@/lib/rbac";

const TONE = { NEW: "sky", CONTACTED: "amber", BOOKED: "emerald", LOST: "rose" } as const;

export default async function EnquiriesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds, clinic, auth, period } = await loadPage(sp);
  const f = s.cur.funnel;
  const rows = await prisma.enquiry.findMany({ where: { clinicId: clinic.id, receivedAt: { gte: period.current.start, lt: period.current.end } }, include: { channel: true, service: true }, orderBy: { receivedAt: "desc" }, take: 100 });
  const edit = can(auth.role, "edit:data");
  return (
    <div>
      <PageHeader title="Enquiries" subtitle="Everyone who contacted the clinic. Keep statuses up to date so you can see how many become appointments." actions={<PeriodPicker branches={ds.branches} />} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Enquiries received" value={f.total} />
        <Stat label="How many enquiries booked?" value={fmt.pct(f.enquiryToBooking)} unavailable={f.enquiryToBooking === null} help="Booked ÷ all enquiries in this period." />
        <Stat label="Still open" value={f.open} sub={<span>need a follow-up</span>} />
        <Stat label="Average time to book" value={f.avgHoursToBooking === null ? "—" : `${f.avgHoursToBooking} h`} unavailable={f.avgHoursToBooking === null} />
      </div>
      <Card className="mt-6">
        <h2 className="mb-2 font-semibold">Enquiries in this period {rows.length === 100 && <span className="text-xs font-normal text-slate-500">(latest 100)</span>}</h2>
        {rows.length === 0 ? <Empty title="No enquiries in this period" /> : (
          <Table head={["Received", "Source", "Service", "Status", edit ? "Update" : ""]} rows={rows.map((e) => [
            fmt.date(e.receivedAt), e.channel?.name ?? "—", e.service?.name ?? "—",
            <span key="s"><Badge tone={TONE[e.status]}>{e.status.toLowerCase()}</Badge>{e.lostReason && <span className="ml-1 text-xs text-slate-500">{e.lostReason}</span>}</span>,
            edit ? (
              <form key="f" action={updateEnquiry} className="flex flex-wrap gap-1">
                <input type="hidden" name="id" value={e.id} />
                <select name="status" defaultValue={e.status} className="rounded border border-slate-300 px-1.5 py-1 text-xs" aria-label="Status"><option>NEW</option><option>CONTACTED</option><option>BOOKED</option><option>LOST</option></select>
                <input name="lostReason" placeholder="Reason if lost" className="w-28 rounded border border-slate-300 px-1.5 py-1 text-xs" aria-label="Lost reason" />
                <button className="rounded border border-slate-300 px-2 py-1 text-xs">Save</button>
              </form>
            ) : "",
          ])} />
        )}
      </Card>
      {edit && (
        <div className="mt-6">
          <FormCard title="Record an enquiry" action={addEnquiry} submit="Add enquiry">
            <Field label="Received"><input type="datetime-local" name="receivedAt" required className={inputCls} /></Field>
            <Field label="Source"><Select name="channelId" options={ds.channels} empty="Unknown" /></Field>
            <Field label="Branch"><Select name="branchId" options={ds.branches} empty="Not set" /></Field>
            <Field label="Service asked about"><Select name="serviceId" options={ds.services} empty="Not specified" /></Field>
          </FormCard>
          <p className="mt-2 text-xs text-slate-500">Only business details are recorded — no names, phone numbers or health information.</p>
        </div>
      )}
    </div>
  );
}
