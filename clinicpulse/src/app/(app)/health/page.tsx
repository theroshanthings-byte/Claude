import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Badge, Progress, Table } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { topFactors } from "@/lib/analytics/health";

export default async function HealthPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { health, ds, snap } = await loadPage(sp);
  const h = health.current;
  const p = health.previous;
  const factors = topFactors(h);
  return (
    <div>
      <PageHeader title="Clinic Health" subtitle="A simple 0-100 score of how the BUSINESS is doing. It says nothing about the quality of clinical care." actions={<PeriodPicker branches={ds.branches} />} />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <div className="text-sm text-slate-600">Score · {snap.period.label}</div>
          <div className="mt-2 text-5xl font-semibold num">{h.score ?? <span className="text-xl text-slate-400">Not enough data</span>}</div>
          <div className="mt-2 text-sm text-slate-600">Previous period: <span className="num font-medium">{p.score ?? "not enough data"}</span>
            {h.score !== null && p.score !== null && <Badge tone={h.score >= p.score ? "emerald" : "rose"}>{h.score >= p.score ? " Improving" : " Declining"}</Badge>}</div>
          <p className="mt-3 text-xs text-slate-500">Based on {h.available} of 5 areas with enough data. The previous score excludes revenue growth (it would need the period before that).</p>
        </Card>
        <Card className="md:col-span-2">
          <div className="mb-3 text-sm font-medium">Three factors affecting the score most</div>
          <ul className="space-y-3">
            {factors.map((f) => (
              <li key={f.key}>
                <div className="flex justify-between text-sm"><span>{f.label} — {f.inputLabel}: <strong className="num">{f.input}%</strong></span><span className="num text-slate-500">{f.score}/20</span></div>
                <div className="mt-1"><Progress value={((f.score ?? 0) / 20) * 100} /></div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card className="mt-6">
        <h2 className="mb-1 font-semibold">How the score is calculated</h2>
        <p className="mb-4 text-sm text-slate-600">Each area is worth up to 20 points, scored on a straight line between a &quot;weak&quot; and a &quot;strong&quot; level. Areas without enough data are left out and the total is scaled to 100 from the rest. With fewer than 3 areas, no score is shown.</p>
        <Table
          head={["Area", "What we measure", "Your value", "Scoring rule", "Points"]}
          align={["left", "left", "right", "left", "right"]}
          rows={h.categories.map((c) => [c.label, c.inputLabel, c.input === null ? "Not enough data" : `${c.input}%`, c.rule, c.score === null ? "—" : `${c.score}/20`])}
        />
      </Card>
    </div>
  );
}
