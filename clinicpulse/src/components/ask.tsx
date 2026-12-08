"use client";
import { useActionState, useState } from "react";
import { askAction } from "@/app/(app)/advisor/actions";
import { inputCls } from "./ui";

export function AskAdvisor({ suggestions, period }: { suggestions: string[]; period: string }) {
  const [state, action, pending] = useActionState(askAction, undefined);
  const [q, setQ] = useState("");
  return (
    <div>
      <form action={action} className="flex gap-2">
        <input type="hidden" name="period" value={period} />
        <input name="q" value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} placeholder="Ask about your clinic's business…" aria-label="Question" />
        <button disabled={pending || !q.trim()} className="shrink-0 rounded-lg bg-brand-700 px-4 text-sm font-medium text-white disabled:opacity-50">{pending ? "Thinking…" : "Ask"}</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((s) => <button key={s} type="button" onClick={() => setQ(s)} className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-700 hover:border-brand-600">{s}</button>)}
      </div>
      {state && (
        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm" aria-live="polite">
          {state.answer.map((l, i) => <p key={i} className="mb-1.5 leading-relaxed text-slate-800">{l}</p>)}
          {state.dataUsed.length > 0 && <p className="mt-2 text-xs text-slate-500">Data used: {state.dataUsed.join(", ")}</p>}
          {state.limitations.length > 0 && <p className="mt-1 text-xs text-amber-700">Limitations: {state.limitations.join(" ")}</p>}
        </div>
      )}
    </div>
  );
}
