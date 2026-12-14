/** Simple horizontal bars (server-rendered, no JS). */
export function BarList({ items, format }: { items: { label: string; value: number; display?: string; note?: string }[]; format?: (v: number) => string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-2.5">
      {items.map((i) => (
        <li key={i.label}>
          <div className="mb-1 flex justify-between gap-2 text-sm">
            <span className="truncate text-slate-700">{i.label}{i.note && <span className="ml-1.5 text-xs text-slate-400">{i.note}</span>}</span>
            <span className="num font-medium text-slate-900">{i.display ?? (format ? format(i.value) : i.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand-600" style={{ width: `${Math.max(1, (i.value / max) * 100)}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export function Funnel({ steps }: { steps: { label: string; value: number; help?: string }[] }) {
  const top = Math.max(1, steps[0]?.value ?? 1);
  return (
    <ol className="space-y-2">
      {steps.map((s, idx) => {
        const prev = idx > 0 ? steps[idx - 1].value : null;
        const conv = prev ? Math.round((s.value / prev) * 1000) / 10 : null;
        return (
          <li key={s.label} className="flex items-center gap-3">
            <div className="w-40 shrink-0 text-sm text-slate-700 sm:w-52">{idx + 1}. {s.label}</div>
            <div className="h-7 flex-1 rounded-md bg-slate-100">
              <div className="flex h-7 items-center rounded-md bg-brand-600 px-2 text-xs font-medium text-white num" style={{ width: `${Math.max(6, (s.value / top) * 100)}%` }}>{s.value}</div>
            </div>
            <div className="w-16 text-right text-xs text-slate-500 num" title={conv !== null && conv > 100 ? "More than the previous stage, usually because some records belong to visits or enquiries from an earlier period" : undefined}>{conv === null ? "" : conv > 100 ? "—" : `${conv}%`}</div>
          </li>
        );
      })}
    </ol>
  );
}
