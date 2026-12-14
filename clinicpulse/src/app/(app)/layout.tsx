import Link from "next/link";
import { Bell } from "lucide-react";
import { Sidebar, MobileNav, Brand } from "@/components/nav";
import { can } from "@/lib/rbac";
import { loadContext } from "@/lib/page";
import { prisma } from "@/lib/db";
import { logoutAction, switchClinicAction } from "@/app/actions";
import { RegisterSW } from "@/components/register-sw";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { auth, clinic } = await loadContext();
  const hidden = [
    ...(can(auth.role, "view:financials") ? [] : ["/revenue", "/expenses", "/financial-health", "/reports"]),
    ...(can(auth.role, "import:data") ? [] : ["/import"]),
    ...(can(auth.role, "manage:users") ? [] : ["/users"]),
    ...(can(auth.role, "manage:settings") ? [] : ["/settings"]),
  ];
  const [clinics, unread] = await Promise.all([
    prisma.clinic.findMany({ where: { organisationId: auth.organisationId, deletedAt: null }, select: { id: true, name: true, isDemo: true }, orderBy: { createdAt: "asc" } }),
    prisma.notification.count({ where: { clinicId: clinic.id, readAt: null } }),
  ]);
  return (
    <div className="min-h-screen">
      <RegisterSW />
      <Sidebar hidden={hidden} />
      <div className="lg:pl-60">
        <header className="no-print sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-2.5 backdrop-blur pt-[max(0.625rem,env(safe-area-inset-top))]">
          <MobileNav hidden={hidden} />
          <div className="lg:hidden"><Brand /></div>
          <form action={switchClinicAction} className="hidden items-center gap-2 sm:flex">
            <select name="clinicId" defaultValue={clinic.id} aria-label="Clinic" className="max-w-[260px] truncate rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm font-medium">
              {clinics.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {clinics.length > 1 && <button className="text-xs text-brand-700">Switch</button>}
          </form>
          {clinic.isDemo && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-amber-900">DEMO DATA</span>}
          <div className="ml-auto flex items-center gap-2">
            <Link href="/notifications" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label={`Alerts (${unread} unread)`}>
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-600" />}
            </Link>
            <span className="hidden text-sm text-slate-600 md:inline">{auth.user.name} · <span className="text-slate-400">{auth.role.toLowerCase()}</span></span>
            <form action={logoutAction}><button className="rounded-lg px-2.5 py-1.5 text-sm text-slate-600 hover:bg-slate-100">Sign out</button></form>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">{children}</main>
      </div>
    </div>
  );
}
