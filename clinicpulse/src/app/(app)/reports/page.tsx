import Link from "next/link";
import { REPORTS } from "@/lib/reports";
import { Card, PageHeader } from "@/components/ui";
import { loadContext } from "@/lib/page";

export default async function ReportsPage() {
  await loadContext("view:financials");
  return (
    <div>
      <PageHeader title="Reports" subtitle="Plain-English reports you can print, save as PDF or download as CSV." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <Card key={r.key}>
            <h2 className="font-semibold">{r.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{r.description}</p>
            <div className="mt-3 flex gap-3 text-sm">
              <Link className="font-medium text-brand-700" href={`/reports/${r.key}?period=${r.period}`}>Open</Link>
              <a className="text-slate-600" href={`/api/export/${r.key}?period=${r.period}`}>Download CSV</a>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
