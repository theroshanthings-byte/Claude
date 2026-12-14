"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { Menu, X, Activity } from "lucide-react";

export const NAV: { group: string; items: [string, string][] }[] = [
  { group: "Overview", items: [["Dashboard", "/dashboard"], ["Clinic Health", "/health"]] },
  { group: "Patient growth", items: [["Enquiries", "/enquiries"], ["Patient Journey", "/journey"], ["Patient Retention", "/retention"], ["Marketing", "/marketing"]] },
  { group: "Clinic operations", items: [["Appointments", "/appointments"], ["Doctors & Staff", "/doctors"], ["Services", "/services"], ["Branches", "/branches"]] },
  { group: "Financials", items: [["Revenue", "/revenue"], ["Expenses", "/expenses"], ["Financial Health", "/financial-health"]] },
  { group: "Intelligence", items: [["AI Growth Advisor", "/advisor"], ["Competitor Insights", "/competitors"], ["Growth Planner", "/planner"]] },
  { group: "Reporting", items: [["Reports", "/reports"], ["Data Import", "/import"]] },
  { group: "Admin", items: [["Users & Permissions", "/users"], ["Settings", "/settings"], ["Organisation", "/organisation"]] },
];

/** Links a role cannot open are hidden (the server enforces the same rules). */
function Links({ onClick, hidden = [] }: { onClick?: () => void; hidden?: string[] }) {
  const path = usePathname();
  const groups = NAV.map((g) => ({ ...g, items: g.items.filter(([, h]) => !hidden.includes(h)) })).filter((g) => g.items.length);
  return (
    <nav className="space-y-5 text-sm" aria-label="Main">
      {groups.map((g) => (
        <div key={g.group}>
          <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{g.group}</div>
          <ul className="space-y-0.5">
            {g.items.map(([label, href]) => (
              <li key={href}>
                <Link href={href} onClick={onClick} className={clsx("block rounded-lg px-3 py-1.5", path.startsWith(href) ? "bg-brand-50 font-medium text-brand-800" : "text-slate-700 hover:bg-slate-100")}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-slate-900">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-700 text-white"><Activity className="h-4 w-4" /></span>
      ClinicPulse
    </Link>
  );
}

export function Sidebar({ hidden }: { hidden?: string[] }) {
  return (
    <aside className="no-print fixed inset-y-0 left-0 hidden w-60 overflow-y-auto border-r border-slate-200 bg-white px-3 py-5 lg:block">
      <div className="mb-6 px-3"><Brand /></div>
      <Links hidden={hidden} />
    </aside>
  );
}

export function MobileNav({ hidden }: { hidden?: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden no-print">
      <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"><Menu className="h-5 w-5" /></button>
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-slate-900/30" onClick={() => setOpen(false)} />
          <div className="relative h-full w-72 overflow-y-auto bg-white px-3 py-5 shadow-xl">
            <div className="mb-6 flex items-center justify-between px-3"><Brand /><button aria-label="Close menu" onClick={() => setOpen(false)} className="p-1"><X className="h-5 w-5" /></button></div>
            <Links hidden={hidden} onClick={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
