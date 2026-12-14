import clsx from "clsx";
import Link from "next/link";
import { Info, ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={clsx("rounded-2xl border border-slate-200 bg-white p-5 shadow-sm", className)}>{children}</div>;
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-slate-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 no-print">{actions}</div>}
    </div>
  );
}

export function SectionTitle({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-3 mt-8 flex items-baseline gap-2">
      <h2 className="text-base font-semibold text-slate-900">{children}</h2>
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </div>
  );
}

export function InfoTip({ text }: { text: string }) {
  return (
    <span className="group relative inline-flex align-middle" tabIndex={0} aria-label={text}>
      <Info className="h-3.5 w-3.5 text-slate-400" aria-hidden />
      <span role="tooltip" className="pointer-events-none absolute left-1/2 top-5 z-20 hidden w-64 -translate-x-1/2 rounded-lg bg-slate-900 p-2.5 text-xs font-normal leading-relaxed text-white shadow-lg group-hover:block group-focus:block">
        {text}
      </span>
    </span>
  );
}

export function Delta({ value, goodWhenUp = true, suffix = "%" }: { value: number | null; goodWhenUp?: boolean; suffix?: string }) {
  if (value === null) return <span className="text-xs text-slate-400">no comparison</span>;
  const up = value > 0;
  const flat = Math.abs(value) < 0.05;
  const good = flat ? null : up === goodWhenUp;
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={clsx("inline-flex items-center gap-0.5 text-xs font-medium num", good === null ? "text-slate-500" : good ? "text-emerald-700" : "text-rose-700")}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {up ? "+" : ""}{value}{suffix}
    </span>
  );
}

export function Stat({
  label, value, help, delta, goodWhenUp = true, sub, unavailable, href,
}: { label: string; value: React.ReactNode; help?: string; delta?: number | null; goodWhenUp?: boolean; sub?: React.ReactNode; unavailable?: boolean; href?: string }) {
  const body = (
    <Card className={clsx("h-full", href && "transition hover:border-brand-600")}>
      <div className="flex items-center gap-1.5 text-sm text-slate-600">
        <span>{label}</span>
        {help && <InfoTip text={help} />}
      </div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 num">
        {unavailable ? <span className="text-base font-medium text-slate-400">Not enough data</span> : value}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        {delta !== undefined && !unavailable && <Delta value={delta} goodWhenUp={goodWhenUp} />}
        {sub}
      </div>
    </Card>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "teal" | "amber" | "rose" | "emerald" | "sky" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700", teal: "bg-brand-50 text-brand-800", amber: "bg-amber-50 text-amber-800",
    rose: "bg-rose-50 text-rose-800", emerald: "bg-emerald-50 text-emerald-800", sky: "bg-sky-50 text-sky-800",
  };
  return <span className={clsx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export const PRIORITY_TONE = { CRITICAL: "rose", HIGH: "amber", MEDIUM: "sky", LOW: "slate" } as const;

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <p className="font-medium text-slate-800">{title}</p>
      {children && <div className="mt-2 text-sm text-slate-600">{children}</div>}
    </div>
  );
}

export function Table({ head, rows, align }: { head: React.ReactNode[]; rows: React.ReactNode[][]; align?: ("left" | "right")[] }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
            {head.map((h, i) => <th key={i} className={clsx("py-2 pr-4 font-medium", align?.[i] === "right" && "text-right")}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-slate-100 last:border-0">
              {r.map((c, j) => <td key={j} className={clsx("py-2.5 pr-4 align-top", align?.[j] === "right" && "text-right num")}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Button({ children, variant = "primary", className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  const v = {
    primary: "bg-brand-700 text-white hover:bg-brand-800",
    secondary: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
    ghost: "text-slate-700 hover:bg-slate-100",
  };
  return <button className={clsx("inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:opacity-50", v[variant], className)} {...rest}>{children}</button>;
}

export function LinkButton({ href, children, variant = "secondary" }: { href: string; children: React.ReactNode; variant?: "primary" | "secondary" }) {
  return (
    <Link href={href} className={clsx("inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition", variant === "primary" ? "bg-brand-700 text-white hover:bg-brand-800" : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50")}>
      {children}
    </Link>
  );
}

export const inputCls = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";
export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function DataLabel({ kind }: { kind: "measured" | "estimate" | "demo" | "illustrative" | "manual" | "imported" }) {
  const map = { measured: ["Measured", "emerald"], estimate: ["Estimate", "amber"], demo: ["Demo data", "amber"], illustrative: ["Illustrative", "amber"], manual: ["Manually entered", "slate"], imported: ["Imported", "sky"] } as const;
  const [t, tone] = map[kind];
  return <Badge tone={tone}>{t}</Badge>;
}

export function Progress({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-brand-600" style={{ width: `${v}%` }} />
    </div>
  );
}

export function Select({ name, options, empty, defaultValue, required }: { name: string; options: { id: string; name: string }[]; empty?: string; defaultValue?: string; required?: boolean }) {
  return (
    <select name={name} defaultValue={defaultValue} required={required} className={inputCls}>
      {empty !== undefined && <option value="">{empty}</option>}
      {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
    </select>
  );
}

export function FormCard({ title, action, children, submit = "Save" }: { title: string; action: (f: FormData) => Promise<void>; children: React.ReactNode; submit?: string }) {
  return (
    <Card>
      <h2 className="mb-3 font-semibold">{title}</h2>
      <form action={action} className="grid gap-3 sm:grid-cols-2">
        {children}
        <div className="sm:col-span-2"><button className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800">{submit}</button></div>
      </form>
    </Card>
  );
}
