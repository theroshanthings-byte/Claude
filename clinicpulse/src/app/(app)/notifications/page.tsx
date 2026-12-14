import { prisma } from "@/lib/db";
import { loadDataset } from "@/lib/dataset";
import { loadContext } from "@/lib/page";
import { syncAlerts } from "@/lib/alerts";
import { formatDate } from "@/lib/locale";
import { PageHeader, Card, Badge, Empty } from "@/components/ui";
import { markNotificationRead } from "../admin-actions";

const TONE = { critical: "rose", warning: "amber", info: "sky" } as const;

export default async function NotificationsPage() {
  const { clinic } = await loadContext("view:dashboard");
  await syncAlerts(prisma, await loadDataset(prisma, clinic.id));
  const list = await prisma.notification.findMany({ where: { clinicId: clinic.id }, orderBy: [{ readAt: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }], take: 50 });
  const unread = list.filter((n) => !n.readAt).length;
  return (
    <div>
      <PageHeader title="Alerts" subtitle="Checked against the last 30 days using the alert levels in Settings. Alerts appear inside ClinicPulse only; nothing is emailed or texted." actions={unread > 0 ? <form action={markNotificationRead}><input type="hidden" name="id" value="all" /><button className="rounded-lg border border-slate-300 px-3 py-2 text-sm">Mark all as read</button></form> : null} />
      {list.length === 0 && <Empty title="No alerts">Everything is within your alert levels.</Empty>}
      <div className="space-y-3">
        {list.map((n) => (
          <Card key={n.id} className={n.readAt ? "opacity-60" : ""}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2"><Badge tone={TONE[n.severity as keyof typeof TONE] ?? "slate"}>{n.severity}</Badge><span className="font-medium">{n.title}</span></div>
                <p className="mt-1 text-sm text-slate-600">{n.body}</p>
                <p className="mt-1 text-xs text-slate-400">{formatDate(n.createdAt, clinic.dateFormat, clinic.timezone)}</p>
              </div>
              {!n.readAt && <form action={markNotificationRead}><input type="hidden" name="id" value={n.id} /><button className="whitespace-nowrap text-xs font-medium text-brand-700 hover:underline">Mark read</button></form>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
