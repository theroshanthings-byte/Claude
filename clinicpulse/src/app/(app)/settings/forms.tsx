"use client";
import { useActionState } from "react";
import { saveSettings, resetDemoAction, type FormState } from "../admin-actions";

const inp = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
type Init = { name: string; country: string; currency: string; timezone: string; dateFormat: string; revenueBasis: string; taxRatePct: number; missedRatePct: number; utilisationPct: number; collectionPct: number; revenueDropPct: number; unansweredReviews: number };

export function SettingsForm({ initial: i, timezones }: { initial: Init; timezones: string[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSettings, undefined);
  const L = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => <label className="text-sm">{label}{children}{hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}</label>;
  return (
    <form action={action} className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-semibold">Clinic & region</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <L label="Clinic name"><input name="name" defaultValue={i.name} required className={inp} /></L>
          <L label="Country"><select name="country" defaultValue={i.country} className={inp}><option value="IN">India</option><option value="US">United States</option></select></L>
          <L label="Currency"><select name="currency" defaultValue={i.currency} className={inp}><option value="INR">₹ Indian rupee</option><option value="USD">$ US dollar</option></select></L>
          <L label="Timezone"><select name="timezone" defaultValue={i.timezone} className={inp}>{timezones.map((t) => <option key={t}>{t}</option>)}</select></L>
          <L label="Date format"><select name="dateFormat" defaultValue={i.dateFormat} className={inp}>{["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].map((f) => <option key={f}>{f}</option>)}</select></L>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-semibold">Money</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <L label="Count revenue when…" hint="Collected = when money is received (cash view). Billed = when the bill is raised."><select name="revenueBasis" defaultValue={i.revenueBasis} className={inp}><option value="collected">Payment is received</option><option value="billed">The bill is raised</option></select></L>
          <L label="Default tax rate (%)" hint="GST / sales tax. Tax is never counted as revenue."><input name="taxRatePct" type="number" step="0.01" min="0" max="50" defaultValue={i.taxRatePct} className={inp} /></L>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-semibold">Alert levels</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <L label="Missed appointments above (%)"><input name="missedRatePct" type="number" min="1" max="100" defaultValue={i.missedRatePct} className={inp} /></L>
          <L label="Doctor time booked below (%)"><input name="utilisationPct" type="number" min="1" max="100" defaultValue={i.utilisationPct} className={inp} /></L>
          <L label="Bills collected below (%)"><input name="collectionPct" type="number" min="1" max="100" defaultValue={i.collectionPct} className={inp} /></L>
          <L label="Revenue drop more than (%)"><input name="revenueDropPct" type="number" min="1" max="100" defaultValue={i.revenueDropPct} className={inp} /></L>
          <L label="Unanswered reviews more than"><input name="unansweredReviews" type="number" min="0" defaultValue={i.unansweredReviews} className={inp} /></L>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button disabled={pending} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{pending ? "Saving…" : "Save settings"}</button>
        {state?.message && <span className="text-sm text-emerald-700" role="status">{state.message}</span>}
        {state?.error && <span className="text-sm text-rose-700" role="alert">{state.error}</span>}
      </div>
    </form>
  );
}

export function ResetDemo() {
  return (
    <form action={resetDemoAction} onSubmit={(e) => { if (!confirm("Reset the demo clinic? All changes to demo data will be lost.")) e.preventDefault(); }} className="mt-3">
      <button className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50">Reset demo data</button>
    </form>
  );
}
