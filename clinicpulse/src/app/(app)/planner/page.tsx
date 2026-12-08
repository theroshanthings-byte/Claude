import Decimal from "decimal.js";
import { prisma } from "@/lib/db";
import { loadPage, type SearchParams } from "@/lib/page";
import { Card, PageHeader, Badge, Progress, Field, inputCls, Empty } from "@/components/ui";
import { GOAL_METRICS, currentGoalValue, goalProgress } from "@/lib/goals";
import { createGoal, createTask, updateTask, deleteGoal } from "./actions";
import { can } from "@/lib/rbac";

export default async function PlannerPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { clinic, ds, fmt, auth } = await loadPage(sp);
  const goals = await prisma.goal.findMany({ where: { clinicId: clinic.id }, include: { tasks: { orderBy: { dueDate: "asc" } } }, orderBy: { createdAt: "desc" } });
  const loose = await prisma.growthTask.findMany({ where: { clinicId: clinic.id, goalId: null }, orderBy: { dueDate: "asc" } });
  const editable = can(auth.role, "edit:plan");
  const show = (metric: string, v: Decimal | null) => {
    if (v === null) return "Not enough data";
    const u = GOAL_METRICS[metric]?.unit;
    return u === "money" ? fmt.money(v) : u === "pct" ? `${v.toDecimalPlaces(1).toString()}%` : v.toString();
  };
  const now = Date.now();
  const TaskRow = ({ t }: { t: (typeof loose)[number] }) => {
    const overdue = t.dueDate && t.dueDate.getTime() < now && t.status !== "DONE";
    return (
      <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="font-medium text-slate-900">{t.title}</div>
          <div className="text-xs text-slate-500">{t.owner || "Unassigned"} · due {fmt.date(t.dueDate)} {overdue && <Badge tone="rose">Overdue</Badge>}</div>
          {t.successMeasure && <div className="text-xs text-slate-500">Success: {t.successMeasure}</div>}
          {t.result && <div className="mt-1 text-xs text-emerald-800">Result: {t.result}</div>}
        </div>
        {editable ? (
          <form action={updateTask} className="flex shrink-0 flex-wrap items-center gap-2">
            <input type="hidden" name="id" value={t.id} />
            <select name="status" defaultValue={t.status} className="rounded-lg border border-slate-300 px-2 py-1 text-sm" aria-label="Status">
              <option value="TODO">To do</option><option value="IN_PROGRESS">In progress</option><option value="DONE">Done</option>
            </select>
            <input name="result" defaultValue={t.result ?? ""} placeholder="Result / note" className="w-40 rounded-lg border border-slate-300 px-2 py-1 text-sm" aria-label="Result" />
            <button className="rounded-lg border border-slate-300 px-2.5 py-1 text-sm">Save</button>
          </form>
        ) : <Badge>{t.status.replace("_", " ").toLowerCase()}</Badge>}
      </li>
    );
  };
  return (
    <div>
      <PageHeader title="Growth Planner" subtitle="Turn recommendations into a 30, 60 or 90-day plan. Set a baseline and target, assign actions and track progress. Targets are aims, not promises." />
      {goals.length === 0 && <Empty title="No growth goals yet">Create one below, or add a recommendation from the Advisor.</Empty>}
      <div className="space-y-4">
        {goals.map((g) => {
          const current = currentGoalValue(ds, g.metric);
          const progress = goalProgress(new Decimal(g.baseline.toString()), new Decimal(g.target.toString()), current);
          const done = g.tasks.filter((t) => t.status === "DONE").length;
          const gap = current === null ? null : new Decimal(g.target.toString()).minus(current);
          const end = new Date(g.startDate.getTime() + g.horizonDays * 86400000);
          return (
            <Card key={g.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold">{g.title}</h2>
                  <p className="text-xs text-slate-500">{GOAL_METRICS[g.metric]?.label} · {g.horizonDays}-day plan · ends {fmt.date(end)}</p>
                </div>
                {editable && <form action={deleteGoal}><input type="hidden" name="id" value={g.id} /><button className="text-xs text-slate-500 hover:text-rose-700">Delete goal</button></form>}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div><div className="text-xs text-slate-500">Baseline</div><div className="font-medium num">{show(g.metric, new Decimal(g.baseline.toString()))}</div></div>
                <div><div className="text-xs text-slate-500">Current (measured)</div><div className="font-medium num">{show(g.metric, current)}</div></div>
                <div><div className="text-xs text-slate-500">Target</div><div className="font-medium num">{show(g.metric, new Decimal(g.target.toString()))}</div></div>
                <div><div className="text-xs text-slate-500">Remaining gap</div><div className="font-medium num">{gap === null ? "—" : gap.lte(0) && !GOAL_METRICS[g.metric]?.lowerIsBetter ? "Target reached" : show(g.metric, gap.abs())}</div></div>
              </div>
              <div className="mt-3"><Progress value={progress ?? 0} /><div className="mt-1 text-xs text-slate-500">{progress ?? 0}% of the way from baseline to target · {done}/{g.tasks.length} actions completed</div></div>
              <ul className="mt-3 divide-y divide-slate-100">{g.tasks.map((t) => <TaskRow key={t.id} t={t} />)}</ul>
            </Card>
          );
        })}
      </div>

      {loose.length > 0 && (
        <Card className="mt-4">
          <h2 className="font-semibold">Actions from recommendations</h2>
          <ul className="mt-2 divide-y divide-slate-100">{loose.map((t) => <TaskRow key={t.id} t={t} />)}</ul>
        </Card>
      )}

      {editable && (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Card>
            <h2 className="mb-3 font-semibold">New growth goal</h2>
            <form action={createGoal} className="space-y-3">
              <Field label="Objective"><input name="title" required className={inputCls} placeholder="Increase monthly collected revenue" /></Field>
              <Field label="Measure"><select name="metric" className={inputCls}>{Object.entries(GOAL_METRICS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></Field>
              <div className="grid grid-cols-3 gap-2">
                <Field label="Baseline"><input name="baseline" type="number" step="0.01" min="0" required className={inputCls} /></Field>
                <Field label="Target"><input name="target" type="number" step="0.01" min="0" required className={inputCls} /></Field>
                <Field label="Plan"><select name="horizonDays" className={inputCls}><option value="30">30 days</option><option value="60">60 days</option><option value="90">90 days</option></select></Field>
              </div>
              <button className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white">Create goal</button>
            </form>
          </Card>
          <Card>
            <h2 className="mb-3 font-semibold">New action</h2>
            <form action={createTask} className="space-y-3">
              <Field label="Action"><input name="title" required className={inputCls} placeholder="Review open enquiries every morning" /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Responsible"><input name="owner" className={inputCls} placeholder="Front desk lead" /></Field>
                <Field label="Deadline"><input name="dueDate" type="date" className={inputCls} /></Field>
              </div>
              <Field label="Goal"><select name="goalId" className={inputCls}><option value="">No goal</option>{goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</select></Field>
              <Field label="How will we know it worked?"><input name="successMeasure" className={inputCls} /></Field>
              <button className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white">Add action</button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
