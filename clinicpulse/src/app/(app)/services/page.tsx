import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Table, FormCard, Field, inputCls, Badge, SectionTitle } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { prisma } from "@/lib/db";
import { updateService, addService } from "../data-actions";
import { can } from "@/lib/rbac";

export default async function ServicesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { snap: s, fmt, ds, clinic, auth } = await loadPage(sp);
  const svcs = await prisma.service.findMany({ where: { clinicId: clinic.id, active: true }, orderBy: { name: "asc" } });
  const edit = can(auth.role, "manage:settings");
  const flag = (x: (typeof s.services)[number]) => {
    if (x.growth !== null && x.growth <= -20) return <Badge tone="rose">Declining</Badge>;
    if (x.appointments > x.prevAppointments * 1.2 && x.prevAppointments >= 3) return <Badge tone="emerald">Demand rising</Badge>;
    if (x.appointments <= 2) return <Badge>Low use</Badge>;
    return null;
  };
  return (
    <div>
      <PageHeader title="Services" subtitle="Revenue is what a service brings in. Gross contribution is revenue minus the service's direct cost (materials, lab fees). Neither is profit." actions={<PeriodPicker branches={ds.branches} />} />
      <Card>
        <Table head={["Service", "Appointments", "Completed", "Revenue", "Avg bill", "Gross contribution", "vs previous", ""]} align={["left", "right", "right", "right", "right", "right", "right", "left"]}
          rows={s.services.map((x) => [x.name, x.appointments, x.completed, fmt.money(x.revenue), x.avgValue ? fmt.money(x.avgValue) : "—", x.contribution ? fmt.money(x.contribution) : "Set direct cost", x.growth === null ? "—" : `${x.growth}%`, flag(x)])} />
      </Card>
      <SectionTitle>Prices, direct costs & follow-up intervals</SectionTitle>
      <Card>
        <Table head={["Service", "Price", "Direct cost", "Follow-up (days)", ""]} rows={svcs.map((x) => edit ? [
          x.name,
          <input key="p" form={`s-${x.id}`} name="price" type="number" step="0.01" min="0" defaultValue={x.price.toString()} className="w-24 rounded border border-slate-300 px-2 py-1 text-sm" aria-label="Price" />,
          <input key="c" form={`s-${x.id}`} name="directCost" type="number" step="0.01" min="0" defaultValue={x.directCost?.toString() ?? ""} className="w-24 rounded border border-slate-300 px-2 py-1 text-sm" aria-label="Direct cost" />,
          <input key="f" form={`s-${x.id}`} name="followUpDays" type="number" min="1" defaultValue={x.followUpDays ?? ""} className="w-20 rounded border border-slate-300 px-2 py-1 text-sm" aria-label="Follow-up days" />,
          <form key="s" id={`s-${x.id}`} action={updateService}><input type="hidden" name="id" value={x.id} /><button className="rounded border border-slate-300 px-2 py-1 text-xs">Save</button></form>,
        ] : [x.name, fmt.money(x.price.toString()), x.directCost ? fmt.money(x.directCost.toString()) : "—", x.followUpDays ?? "—", ""])} />
        <p className="mt-2 text-xs text-slate-500">Follow-up intervals should reflect clinical judgement. Leave empty when no routine follow-up applies.</p>
      </Card>
      {edit && <div className="mt-6"><FormCard title="Add a service" action={addService}>
        <Field label="Name"><input name="name" required className={inputCls} /></Field>
        <Field label="Category"><input name="category" className={inputCls} placeholder="Consultation" /></Field>
        <Field label={`Price (${clinic.currency})`}><input name="price" type="number" step="0.01" min="0" required className={inputCls} /></Field>
        <Field label="Duration (minutes)"><input name="durationMin" type="number" min="5" defaultValue={20} required className={inputCls} /></Field>
      </FormCard></div>}
    </div>
  );
}
