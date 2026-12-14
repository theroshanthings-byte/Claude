"use client";
import { useState, useTransition } from "react";
import Papa from "papaparse";
import { IMPORT_KINDS, autoMap, MAX_ROWS, type ImportKind } from "@/lib/import";
import { runImport, type ImportResult } from "./actions";

const sel = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

export function Importer() {
  const [kind, setKind] = useState<ImportKind>("transactions");
  const [file, setFile] = useState<{ name: string; headers: string[]; rows: Record<string, string>[] } | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ImportResult | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const fields = IMPORT_KINDS[kind].fields;

  function onFile(f: File | undefined) {
    setResult(null); setErr(null);
    if (!f) return;
    if (f.size > 3_000_000) { setErr("File is larger than 3 MB. Split it into smaller files."); return; }
    Papa.parse<Record<string, string>>(f, {
      header: true, skipEmptyLines: true,
      complete: (res) => {
        const headers = res.meta.fields ?? [];
        if (!headers.length) { setErr("Could not find a header row."); return; }
        if (res.data.length > MAX_ROWS) { setErr(`The file has ${res.data.length} rows; the limit is ${MAX_ROWS}.`); return; }
        setFile({ name: f.name, headers, rows: res.data });
        setMapping(autoMap(kind, headers));
      },
      error: () => setErr("Could not read this file as CSV."),
    });
  }
  function changeKind(k: ImportKind) { setKind(k); setResult(null); if (file) setMapping(autoMap(k, file.headers)); }
  function go(dryRun: boolean) {
    if (!file) return;
    start(async () => {
      try { setResult(await runImport({ kind, fileName: file.name, mapping, rows: file.rows, dryRun })); }
      catch { setErr("The import failed. Nothing was saved. Check your permissions and try again."); }
    });
  }
  const missingRequired = fields.filter((f) => f.required && !mapping[f.key]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">What are you importing?
            <select className={sel + " mt-1 w-full"} value={kind} onChange={(e) => changeKind(e.target.value as ImportKind)}>
              {Object.entries(IMPORT_KINDS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </label>
          <label className="text-sm">CSV file
            <input type="file" accept=".csv,text/csv" className="mt-1 block w-full text-sm" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-500">Not sure of the format? <a className="text-brand-700 underline" href={`/api/import-template/${kind}`}>Download the {IMPORT_KINDS[kind].label.toLowerCase()} template</a>. Do not include patient names or phone numbers — use a patient code.</p>
        {err && <p className="mt-2 text-sm text-rose-700" role="alert">{err}</p>}
      </div>

      {file && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Match your columns</h2>
          <p className="text-xs text-slate-500">{file.name} · {file.rows.length} rows. We guessed the matches; check them.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((f) => (
              <label key={f.key} className="text-sm">{f.label}{f.required && <span className="text-rose-600"> *</span>}
                <select className={sel + " mt-1 w-full"} value={mapping[f.key] ?? ""} onChange={(e) => setMapping({ ...mapping, [f.key]: e.target.value })}>
                  <option value="">— not in my file —</option>
                  {file.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </label>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button disabled={pending || missingRequired.length > 0} onClick={() => go(true)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-50">{pending ? "Working…" : "Check file (nothing is saved)"}</button>
            <button disabled={pending || missingRequired.length > 0 || !result?.dryRun || result.valid === 0} onClick={() => go(false)} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">Import valid rows</button>
          </div>
          {missingRequired.length > 0 && <p className="mt-2 text-xs text-rose-700">Choose a column for: {missingRequired.map((f) => f.label).join(", ")}</p>}
        </div>
      )}

      {result && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-live="polite">
          <h2 className="font-semibold">{result.dryRun ? "Check result" : "Import finished"}</h2>
          {result.message ? <p className="text-sm text-rose-700">{result.message}</p> : (
            <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
              <li>Rows in file: <strong>{result.total}</strong></li>
              <li>Valid rows: <strong>{result.valid}</strong></li>
              <li>Rows with problems: <strong>{result.total - result.valid}</strong></li>
              <li>Already imported (same record ID): <strong>{result.skippedExisting}</strong></li>
              {!result.dryRun && <li className="text-emerald-700">Saved: <strong>{result.imported}</strong></li>}
            </ul>
          )}
          {result.errors.length > 0 && (
            <div className="mt-3 max-h-72 overflow-auto">
              <table className="w-full text-xs"><thead><tr className="text-left text-slate-500"><th className="py-1">Row</th><th>Field</th><th>Problem</th></tr></thead>
                <tbody>{result.errors.map((e, i) => <tr key={i} className="border-t border-slate-100"><td className="py-1">{e.row}</td><td>{e.field}</td><td>{e.message}</td></tr>)}</tbody></table>
              {result.errors.length >= 200 && <p className="mt-1 text-xs text-slate-500">Showing the first 200 problems.</p>}
            </div>
          )}
          {result.dryRun && result.valid > 0 && <p className="mt-2 text-xs text-slate-500">Rows with problems will be skipped. Fix them in your file and import again — rows with a record ID will not be duplicated.</p>}
        </div>
      )}
    </div>
  );
}
