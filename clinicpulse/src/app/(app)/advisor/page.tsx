import { loadPage, type SearchParams } from "@/lib/page";
import { prisma } from "@/lib/db";
import { Card, PageHeader, Badge, PRIORITY_TONE, DataLabel, Empty } from "@/components/ui";
import { PeriodPicker } from "@/components/period-picker";
import { AskAdvisor } from "@/components/ask";
import { SUGGESTED_QUESTIONS } from "@/lib/advisor/ask";
import { planRecommendation, dismissRecommendation } from "./actions";
import { can } from "@/lib/rbac";

export default async function AdvisorPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { recs, fmt, clinic, ds, auth, period } = await loadPage(sp);
  const states = await prisma.recommendationState.findMany({ where: { clinicId: clinic.id } });
  const stateOf = new Map(states.map((s) => [s.key, s.status]));
  const showDismissed = sp.show === "all";
  const visible = recs.filter((r) => showDismissed || stateOf.get(r.key) !== "dismissed");
  const canPlan = can(auth.role, "edit:plan");
  return (
    <div>
      <PageHeader title="AI Growth Advisor" subtitle="Specific opportunities found in your own data. Each one shows the evidence, an action and how to measure success. Impacts are estimates, never guarantees." actions={<PeriodPicker branches={ds.branches} />} />
      <Card>
        <div className="mb-2 text-sm font-medium">Ask a question</div>
        <AskAdvisor suggestions={SUGGESTED_QUESTIONS} period={period.key} />
        <p className="mt-3 text-xs text-slate-500">Answers come from the ClinicPulse rules engine using only your recorded business data. No AI provider is connected; no clinical advice is given.</p>
      </Card>

      <div className="mb-3 mt-8 flex items-center justify-between">
        <h2 className="font-semibold">Recommendations · {period.label} <span className="text-sm font-normal text-slate-500">({visible.length})</span></h2>
        <a href={showDismissed ? "?" : "?show=all"} className="text-sm text-brand-700">{showDismissed ? "Hide dismissed" : "Show dismissed"}</a>
      </div>
      {visible.length === 0 && <Empty title="No recommendations for this period">Either nothing stands out or there isn&apos;t enough data yet. Try a longer period.</Empty>}
      <div className="space-y-4">
        {visible.map((r) => {
          const st = stateOf.get(r.key);
          const due = new Date(Date.now() + r.dueInDays * 86400000);
          return (
            <Card key={r.key}>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={PRIORITY_TONE[r.priority]}>{r.priority}</Badge>
                <Badge>{r.area}</Badge>
                <h3 className="font-semibold text-slate-900">{r.title}</h3>
                {st === "planned" && <Badge tone="emerald">In growth plan</Badge>}
                {st === "dismissed" && <Badge>Dismissed</Badge>}
              </div>
              <dl className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                <div><dt className="text-xs font-medium uppercase text-slate-500">What happened</dt><dd className="mt-0.5 text-slate-800">{r.problem}</dd></div>
                <div><dt className="text-xs font-medium uppercase text-slate-500">Supporting data <DataLabel kind="measured" /></dt><dd className="mt-0.5"><ul className="list-disc pl-4 text-slate-700">{r.evidence.map((e) => <li key={e}>{e}</li>)}</ul></dd></div>
                <div><dt className="text-xs font-medium uppercase text-slate-500">Why it matters</dt><dd className="mt-0.5 text-slate-700">{r.whyItMatters}</dd></div>
                <div><dt className="text-xs font-medium uppercase text-slate-500">What to do</dt><dd className="mt-0.5 text-slate-800">{r.action}</dd></div>
                <div><dt className="text-xs font-medium uppercase text-slate-500">Potential impact <DataLabel kind="estimate" /></dt><dd className="mt-0.5 text-slate-700">{r.impact?.amount ? <><strong className="num">{fmt.money(r.impact.amount)}</strong> — {r.impact.explanation}</> : "Not calculable from available data."}</dd></div>
                <div><dt className="text-xs font-medium uppercase text-slate-500">Confidence · suggested by · success measure</dt><dd className="mt-0.5 text-slate-700">{r.confidence} confidence · by {fmt.date(due)} · {r.successMeasure}</dd></div>
              </dl>
              {canPlan && st !== "planned" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <form action={planRecommendation}>
                    <input type="hidden" name="key" value={r.key} /><input type="hidden" name="title" value={r.title} /><input type="hidden" name="measure" value={r.successMeasure} /><input type="hidden" name="days" value={r.dueInDays} />
                    <button className="rounded-lg bg-brand-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-800">Add to growth plan</button>
                  </form>
                  {st !== "dismissed" && (
                    <form action={dismissRecommendation}><input type="hidden" name="key" value={r.key} /><button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700">Dismiss</button></form>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
