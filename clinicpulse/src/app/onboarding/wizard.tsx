"use client";
import { useState, useTransition } from "react";
import { SPECIALTIES, specialty } from "@/lib/specialties";
import { REGIONS, US_TIMEZONES } from "@/lib/locale";
import { completeOnboarding } from "./actions";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + (m || 0); };

type Svc = { name: string; category: string; price: number; durationMin: number; followUpDays: number | null };

export function Wizard({ orgName }: { orgName: string }) {
  const [step, setStep] = useState(0);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [d, setD] = useState({
    organisation: orgName, clinicName: "", city: "", country: "IN" as "IN" | "US", timezone: "Asia/Kolkata", specialty: "general_practice",
    doctorCount: 1, doctors: [""], branchCount: 1, branches: ["Main clinic"], services: [] as Svc[],
    days: [1, 2, 3, 4, 5, 6], open: "09:00", close: "18:00", revenueBasis: "collected" as "collected" | "billed", taxRatePct: 0, dataChoice: "sample" as "sample" | "import" | "empty",
  });
  const set = (p: Partial<typeof d>) => setD((x) => ({ ...x, ...p }));
  const loadServices = (spec: string, country: "IN" | "US") => specialty(spec).services.map((s) => ({ name: s.name, category: s.category, price: country === "IN" ? s.priceIN : s.priceUS, durationMin: s.durationMin, followUpDays: s.followUpDays }));
  const cur = REGIONS[d.country].currency;

  const steps: { title: string; body: React.ReactNode; valid: boolean }[] = [
    { title: "Organisation details", valid: d.organisation.trim().length >= 2, body: <label className="block text-sm">Organisation or practice group name<input className={input + " mt-1"} value={d.organisation} onChange={(e) => set({ organisation: e.target.value })} /></label> },
    { title: "Clinic details", valid: d.clinicName.trim().length >= 2, body: <div className="space-y-3"><label className="block text-sm">Clinic name<input className={input + " mt-1"} value={d.clinicName} onChange={(e) => set({ clinicName: e.target.value })} placeholder="Shah Family Clinic" /></label><label className="block text-sm">City<input className={input + " mt-1"} value={d.city} onChange={(e) => set({ city: e.target.value })} /></label></div> },
    { title: "Country and currency", valid: true, body: (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {(["IN", "US"] as const).map((c) => (
            <button type="button" key={c} onClick={() => set({ country: c, timezone: REGIONS[c].timezone, services: d.services.length ? loadServices(d.specialty, c) : [] })} className={`rounded-xl border p-3 text-left text-sm ${d.country === c ? "border-brand-600 bg-brand-50" : "border-slate-200"}`}>
              <div className="font-medium">{c === "IN" ? "India" : "United States"}</div>
              <div className="text-xs text-slate-500">{REGIONS[c].currency} · {REGIONS[c].dateFormat} · {REGIONS[c].phoneExample}</div>
            </button>
          ))}
        </div>
        {d.country === "US" && <label className="block text-sm">Time zone<select className={input + " mt-1"} value={d.timezone} onChange={(e) => set({ timezone: e.target.value })}>{US_TIMEZONES.map((t) => <option key={t}>{t}</option>)}</select></label>}
        <p className="text-xs text-slate-500">You can change currency, date format and time zone later in Settings.</p>
      </div>) },
    { title: "Specialty", valid: true, body: (
      <div>
        <select className={input} value={d.specialty} onChange={(e) => set({ specialty: e.target.value, services: loadServices(e.target.value, d.country) })}>{SPECIALTIES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select>
        <p className="mt-2 text-xs text-slate-500">This sets suggested services and highlights the most useful measures. Your dashboard stays the same.</p>
      </div>) },
    { title: "Doctors", valid: d.doctors.every((x) => x.trim().length >= 2), body: (
      <div className="space-y-2">
        <label className="block text-sm">How many doctors?<input type="number" min={1} max={50} className={input + " mt-1"} value={d.doctorCount} onChange={(e) => { const n = Math.max(1, Math.min(50, Number(e.target.value) || 1)); set({ doctorCount: n, doctors: Array.from({ length: n }, (_, i) => d.doctors[i] ?? "") }); }} /></label>
        {d.doctors.map((v, i) => <input key={i} className={input} placeholder={`Doctor ${i + 1} name`} value={v} onChange={(e) => set({ doctors: d.doctors.map((x, j) => (j === i ? e.target.value : x)) })} />)}
      </div>) },
    { title: "Branches", valid: d.branches.every((x) => x.trim().length >= 2), body: (
      <div className="space-y-2">
        <label className="block text-sm">How many locations?<input type="number" min={1} max={20} className={input + " mt-1"} value={d.branchCount} onChange={(e) => { const n = Math.max(1, Math.min(20, Number(e.target.value) || 1)); set({ branchCount: n, branches: Array.from({ length: n }, (_, i) => d.branches[i] ?? "") }); }} /></label>
        {d.branches.map((v, i) => <input key={i} className={input} placeholder={`Branch ${i + 1} name`} value={v} onChange={(e) => set({ branches: d.branches.map((x, j) => (j === i ? e.target.value : x)) })} />)}
      </div>) },
    { title: "Services and pricing", valid: (d.services.length ? d.services : loadServices(d.specialty, d.country)).every((s) => s.name.trim().length >= 2), body: (() => {
      const svcs = d.services.length ? d.services : loadServices(d.specialty, d.country);
      const upd = (i: number, p: Partial<Svc>) => set({ services: svcs.map((s, j) => (j === i ? { ...s, ...p } : s)) });
      return (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">Suggested for your specialty — edit freely. Prices in {cur}. Follow-up interval is optional and should reflect your clinical judgement.</p>
          {svcs.map((s, i) => (
            <div key={i} className="grid grid-cols-12 gap-2">
              <input className={input + " col-span-5"} value={s.name} onChange={(e) => upd(i, { name: e.target.value })} aria-label="Service name" />
              <input className={input + " col-span-3"} type="number" min={0} value={s.price} onChange={(e) => upd(i, { price: Number(e.target.value) })} aria-label="Price" />
              <input className={input + " col-span-2"} type="number" min={5} value={s.durationMin} onChange={(e) => upd(i, { durationMin: Number(e.target.value) })} aria-label="Minutes" />
              <input className={input + " col-span-2"} type="number" min={1} placeholder="F/U days" value={s.followUpDays ?? ""} onChange={(e) => upd(i, { followUpDays: e.target.value ? Number(e.target.value) : null })} aria-label="Follow-up days" />
            </div>
          ))}
          <button type="button" className="text-sm text-brand-700" onClick={() => set({ services: [...svcs, { name: "", category: "Other", price: 0, durationMin: 20, followUpDays: null }] })}>+ Add service</button>
        </div>
      );
    })() },
    { title: "Operating hours", valid: toMin(d.close) > toMin(d.open) && d.days.length > 0, body: (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">{DAYS.map((n, i) => <button type="button" key={n} onClick={() => set({ days: d.days.includes(i) ? d.days.filter((x) => x !== i) : [...d.days, i] })} className={`rounded-lg border px-3 py-1.5 text-sm ${d.days.includes(i) ? "border-brand-600 bg-brand-50" : "border-slate-200"}`}>{n}</button>)}</div>
        <div className="grid grid-cols-2 gap-2"><label className="text-sm">Opens<input type="time" className={input + " mt-1"} value={d.open} onChange={(e) => set({ open: e.target.value })} /></label><label className="text-sm">Closes<input type="time" className={input + " mt-1"} value={d.close} onChange={(e) => set({ close: e.target.value })} /></label></div>
        <p className="text-xs text-slate-500">Used to calculate how much appointment time is available. You can set individual doctor hours later.</p>
      </div>) },
    { title: "Financial settings", valid: true, body: (
      <div className="space-y-3">
        <label className="block text-sm">Count revenue when…<select className={input + " mt-1"} value={d.revenueBasis} onChange={(e) => set({ revenueBasis: e.target.value as "collected" | "billed" })}><option value="collected">Money is received (collected — recommended)</option><option value="billed">The patient is billed</option></select></label>
        <label className="block text-sm">Default tax rate on taxable services (%)<input type="number" min={0} max={50} step="0.01" className={input + " mt-1"} value={d.taxRatePct} onChange={(e) => set({ taxRatePct: Number(e.target.value) })} /></label>
        <p className="text-xs text-slate-500">Many healthcare services are tax-exempt; check with your accountant. Tax is never counted as revenue.</p>
      </div>) },
    { title: "Your data", valid: true, body: (
      <div className="space-y-2">
        {([["sample", "Explore with sample data", "Adds a separate, clearly-labelled demo clinic so you can see everything working. Your real clinic stays empty."], ["import", "Import my existing data", "Upload CSV files for revenue, expenses, appointments, enquiries and more."], ["empty", "Start empty", "Enter data as you go."]] as const).map(([k, t, desc]) => (
          <button type="button" key={k} onClick={() => set({ dataChoice: k })} className={`block w-full rounded-xl border p-3 text-left ${d.dataChoice === k ? "border-brand-600 bg-brand-50" : "border-slate-200"}`}><div className="text-sm font-medium">{t}</div><div className="text-xs text-slate-500">{desc}</div></button>
        ))}
      </div>) },
  ];

  const submit = () => {
    setError(null);
    const services = d.services.length ? d.services : loadServices(d.specialty, d.country);
    start(async () => {
      const r = await completeOnboarding({ organisation: d.organisation, clinicName: d.clinicName, city: d.city, country: d.country, timezone: d.timezone, specialty: d.specialty, doctors: d.doctors, branches: d.branches, services, days: d.days, open: toMin(d.open), close: toMin(d.close), revenueBasis: d.revenueBasis, taxRatePct: d.taxRatePct, dataChoice: d.dataChoice });
      if (r?.error) setError(r.error);
    });
  };
  const s = steps[step];
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-1 text-xs font-medium text-slate-500">Step {step + 1} of {steps.length}</div>
      <div className="mb-4 h-1.5 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
      <h1 className="mb-4 text-lg font-semibold">{s.title}</h1>
      {s.body}
      {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800">{error}</p>}
      <div className="mt-6 flex justify-between">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className="rounded-lg px-3 py-2 text-sm text-slate-600 disabled:opacity-40">Back</button>
        {step < steps.length - 1
          ? <button type="button" disabled={!s.valid} onClick={() => { if (step === 3 && !d.services.length) set({ services: loadServices(d.specialty, d.country) }); setStep(step + 1); }} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">Continue</button>
          : <button type="button" disabled={pending} onClick={submit} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{pending ? "Setting up…" : "Finish setup"}</button>}
      </div>
    </div>
  );
}
