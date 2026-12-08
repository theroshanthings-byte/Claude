"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";

const OPTIONS: [string, string][] = [["today", "Today"], ["week", "This week"], ["month", "This month"], ["last_month", "Last month"], ["quarter", "This quarter"], ["year", "This year"], ["custom", "Custom range"]];

export function PeriodPicker({ branches }: { branches?: { id: string; name: string }[] }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const period = sp.get("period") ?? "month";
  const [from, setFrom] = useState(sp.get("from") ?? "");
  const [to, setTo] = useState(sp.get("to") ?? "");
  const go = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) (v === null || v === "" ? p.delete(k) : p.set(k, v));
    router.push(`${path}?${p.toString()}`);
  };
  const sel = "rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm";
  return (
    <div className="flex flex-wrap items-center gap-2 no-print">
      <select aria-label="Period" className={sel} value={period} onChange={(e) => go({ period: e.target.value, ...(e.target.value !== "custom" ? { from: null, to: null } : {}) })}>
        {OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      {period === "custom" && (
        <>
          <input aria-label="From" type="date" className={sel} value={from} onChange={(e) => setFrom(e.target.value)} />
          <input aria-label="To" type="date" className={sel} value={to} onChange={(e) => setTo(e.target.value)} />
          <button className="rounded-lg bg-brand-700 px-3 py-1.5 text-sm text-white" onClick={() => go({ from, to })}>Apply</button>
        </>
      )}
      {branches && branches.length > 1 && (
        <select aria-label="Branch" className={sel} value={sp.get("branch") ?? ""} onChange={(e) => go({ branch: e.target.value })}>
          <option value="">All branches</option>
          {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      )}
    </div>
  );
}
