"use client";
import { useState } from "react";
import Decimal from "decimal.js";

/** What-if break-even: fixed costs ÷ (1 − variable cost %) = revenue needed; ÷ average bill = visits needed. */
export function BreakEvenCalculator({ currency, locale, fixed, variablePct, avgBill }: { currency: string; locale: string; fixed: number; variablePct: number; avgBill: number }) {
  const [f, setF] = useState(fixed);
  const [v, setV] = useState(variablePct);
  const [b, setB] = useState(avgBill);
  const fmt = (n: Decimal) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(n.toNumber());
  const ratio = new Decimal(1).minus(new Decimal(v || 0).div(100));
  const rev = ratio.gt(0) ? new Decimal(f || 0).div(ratio) : null;
  const visits = rev && b > 0 ? rev.div(b).ceil() : null;
  const inp = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Fixed costs for the period<input type="number" min={0} className={inp} value={f} onChange={(e) => setF(Number(e.target.value))} /></label>
        <label className="text-sm">Variable costs as % of revenue<input type="number" min={0} max={99} className={inp} value={v} onChange={(e) => setV(Number(e.target.value))} /></label>
        <label className="text-sm">Average bill per visit<input type="number" min={1} className={inp} value={b} onChange={(e) => setB(Number(e.target.value))} /></label>
      </div>
      <p className="mt-4 text-sm" aria-live="polite">
        {rev ? <>You need about <strong>{fmt(rev)}</strong> of revenue{visits ? <>, or roughly <strong>{visits.toString()} visits</strong>,</> : null} to cover your costs.</> : "Variable costs must be below 100% of revenue."}
      </p>
      <p className="mt-1 text-xs text-slate-500">Pre-filled from your selected period. Change the numbers to test scenarios.</p>
    </div>
  );
}
