/**
 * Question answering for the Growth Advisor.
 * The default provider is rules-based: it matches the question to an intent and answers ONLY from the
 * clinic's snapshot. An LLM provider can be plugged in via AdvisorProvider later; it must receive the
 * same snapshot facts and must not invent numbers or give clinical advice.
 */
import type { Snapshot } from "../analytics/snapshot";
import type { Fmt, Recommendation } from "./rules";

export type AdvisorAnswer = { intent: string; answer: string[]; dataUsed: string[]; limitations: string[] };

export interface AdvisorProvider {
  name: string;
  answer(question: string, s: Snapshot, recs: Recommendation[], fmt: Fmt): Promise<AdvisorAnswer>;
}

const CLINICAL = /\b(diagnos|prescri|dose|dosage|medicine|medication|treat(ment)? for|symptom|cure)\w*/i;

const INTENTS: { key: string; test: RegExp }[] = [
  { key: "clinical", test: CLINICAL },
  { key: "revenue_change", test: /(why).*(revenue|income|earning).*(down|decreas|drop|fall|up|increas)|revenue.*(decreas|drop|fall)/i },
  { key: "top_service", test: /(which|what|top|best).*(service|treatment|procedure)/i },
  { key: "no_show", test: /(not attend|no.?show|miss(ed|ing)? appointment|attendance|not coming)/i },
  { key: "best_channel", test: /(marketing|channel|source|advert|ads?\b|instagram|google)/i },
  { key: "break_even", test: /break.?even/i },
  { key: "profitability", test: /(profit|margin|cost|expens)/i },
  { key: "branch", test: /(branch|location)/i },
  { key: "opportunities", test: /(opportunit|grow|biggest)/i },
  { key: "focus", test: /(focus|priorit|this month|what should i do|next)/i },
];

export function detectIntent(q: string) {
  return INTENTS.find((i) => i.test.test(q))?.key ?? "focus";
}

export const rulesProvider: AdvisorProvider = {
  name: "ClinicPulse rules engine",
  async answer(question, s, recs, fmt) {
    const intent = detectIntent(question);
    const a: string[] = [];
    const used: string[] = [];
    const lim: string[] = [];
    const top = (n: number) => recs.slice(0, n);

    switch (intent) {
      case "clinical":
        a.push("I can't help with diagnoses, treatments or other clinical questions. ClinicPulse only analyses business data (appointments, revenue, costs, enquiries). Please rely on clinical judgement and guidelines for patient care.");
        break;
      case "revenue_change": {
        if (s.revenueGrowth === null) {
          a.push("There isn't enough revenue data in the previous period to compare.");
          lim.push("Previous period has no revenue records.");
          break;
        }
        const dir = s.revenueGrowth < 0 ? "decreased" : "increased";
        a.push(`Revenue ${dir} ${Math.abs(s.revenueGrowth)}%: ${fmt.money(s.cur.revenue)} this period vs ${fmt.money(s.prev.revenue)} before (${s.basis} basis).`);
        a.push(`Completed appointments: ${s.cur.appts.completed} vs ${s.prev.appts.completed}. Enquiries: ${s.cur.funnel.total} vs ${s.prev.funnel.total}. Missed rate: ${s.cur.appts.missedRate ?? "—"}% vs ${s.prev.appts.missedRate ?? "—"}%.`);
        const movers = [...s.services].filter((x) => x.growth !== null).sort((x, y) => (x.growth as number) - (y.growth as number));
        if (movers.length) a.push(`Largest service changes: ${movers.slice(0, 2).map((m) => `${m.name} ${m.growth}%`).join(", ")}; ${movers.slice(-1).map((m) => `${m.name} ${m.growth}%`).join("")}.`);
        a.push("These are the measured changes. Which one caused the change is an interpretation - check the stage that moved most.");
        used.push("Revenue transactions", "Appointments", "Enquiries");
        break;
      }
      case "top_service": {
        const svc = s.services.filter((x) => x.transactions > 0);
        if (!svc.length) { a.push("No service revenue recorded in this period."); break; }
        a.push(`Highest revenue: ${svc[0].name} with ${fmt.money(svc[0].revenue)} from ${svc[0].transactions} bills.`);
        const contrib = svc.filter((x) => x.contribution !== null).sort((x, y) => y.contribution!.comparedTo(x.contribution!));
        if (contrib.length) a.push(`Highest gross contribution (revenue minus direct cost): ${contrib[0].name} with ${fmt.money(contrib[0].contribution!)}.`);
        else lim.push("Direct costs per service are not set, so contribution can't be calculated.");
        a.push("Revenue is not profit. Use this to plan capacity, not to recommend services to patients.");
        used.push("Revenue transactions", "Service settings");
        break;
      }
      case "no_show": {
        const ap = s.cur.appts;
        if (ap.missedRate === null) { a.push("No confirmed past appointments in this period to measure."); break; }
        a.push(`${ap.missedRate}% of confirmed appointments were missed (${ap.noShow} no-shows); ${ap.cancellationRate ?? "—"}% of bookings were cancelled.`);
        a.push("ClinicPulse records that patients missed appointments, not why. Common business causes are no reminder, long lead time between booking and visit, and inconvenient slots.");
        const r = recs.find((x) => x.key === "missed-appointments");
        if (r) a.push(`Suggested action: ${r.action}`);
        lim.push("Reasons for no-shows are not recorded in the data.");
        used.push("Appointments");
        break;
      }
      case "best_channel": {
        const withRev = s.channels.filter((c) => c.enquiries > 0 || c.revenue.gt(0));
        if (!withRev.length) { a.push("No enquiries or attributed revenue by channel in this period."); break; }
        const byRev = [...withRev].sort((x, y) => y.revenue.comparedTo(x.revenue));
        a.push(`Most attributed revenue: ${byRev[0].name} (${fmt.money(byRev[0].revenue)}, ${byRev[0].newPatients} new patients).`);
        const paid = withRev.filter((c) => c.revenueToSpend !== null).sort((x, y) => (y.revenueToSpend as number) - (x.revenueToSpend as number));
        if (paid.length) a.push(`Best revenue-to-spend among paid channels: ${paid[0].name} at ${paid[0].revenueToSpend}×; weakest: ${paid[paid.length - 1].name} at ${paid[paid.length - 1].revenueToSpend}×.`);
        a.push("Revenue-to-spend is a revenue ratio, not profit ROI. Attribution uses the patient's first recorded source.");
        used.push("Enquiries", "Marketing spend", "Revenue transactions");
        break;
      }
      case "break_even": {
        if (!s.breakEven) { a.push("Break-even can't be calculated: it needs revenue and expenses split into fixed and variable for this period."); break; }
        a.push(`Estimated break-even revenue for this period: ${fmt.money(s.breakEven)}. Current revenue: ${fmt.money(s.cur.revenue)}.`);
        a.push(`Calculation: fixed costs ${fmt.money(s.cur.exp.fixed)} ÷ contribution margin ratio (revenue minus variable costs ${fmt.money(s.cur.exp.variable)}, divided by revenue).`);
        used.push("Expenses (fixed/variable)", "Revenue");
        break;
      }
      case "profitability": {
        if (s.cur.profit === null) { a.push("Needs both revenue and expenses for this period."); break; }
        a.push(`Operating profit: ${fmt.money(s.cur.profit)} (margin ${s.cur.margin}%). Revenue ${fmt.money(s.cur.revenue)} − expenses ${fmt.money(s.cur.exp.total)}.`);
        const relevant = recs.filter((r) => ["Expenses", "Capacity", "Revenue", "Marketing"].includes(r.area)).slice(0, 3);
        relevant.forEach((r, i) => a.push(`${i + 1}. ${r.title} - ${r.action}`));
        a.push("This is accounting profit for the period, not cash flow.");
        used.push("Revenue transactions", "Expenses");
        break;
      }
      case "branch": {
        if (s.branches.length < 2) { a.push("Only one branch is set up, so there's nothing to compare."); break; }
        s.branches.forEach((b) => a.push(`${b.name}: revenue ${fmt.money(b.revenue)} (${b.growth ?? "—"}% vs previous), utilisation ${b.utilisation ?? "—"}%, enquiry conversion ${b.conversion ?? "—"}%.`));
        const r = recs.find((x) => x.area === "Branches");
        if (r) a.push(`Needs attention: ${r.title}. ${r.action}`);
        used.push("Branch-level revenue, appointments, enquiries");
        break;
      }
      case "opportunities": {
        const withImpact = recs.filter((r) => r.impact?.amount);
        const list = (withImpact.length >= 3 ? withImpact : recs).slice(0, 3);
        if (!list.length) { a.push("No clear opportunities were found in the available data."); break; }
        list.forEach((r, i) => a.push(`${i + 1}. ${r.title}${r.impact?.amount ? ` - estimated ${fmt.money(r.impact.amount)}` : ""}. ${r.action}`));
        a.push("Impact figures are estimates based on your averages, not guarantees.");
        used.push("All business data in this period");
        break;
      }
      default: {
        const list = top(3);
        if (!list.length) { a.push("Nothing urgent stands out in the available data. Keep recording enquiries, appointments and payments so trends become visible."); break; }
        a.push("Based on your data, focus on:");
        list.forEach((r, i) => a.push(`${i + 1}. [${r.priority}] ${r.title} - ${r.action}`));
        used.push("All business data in this period");
      }
    }
    if (!used.length && intent !== "clinical") lim.push("Not enough data for this question.");
    return { intent, answer: a, dataUsed: used, limitations: lim };
  },
};

export const SUGGESTED_QUESTIONS = [
  "Why did my revenue decrease?",
  "Which service generates the most revenue?",
  "Why are patients not attending appointments?",
  "Which marketing channel performs best?",
  "How can I improve my clinic's profitability?",
  "What should I focus on this month?",
  "How much revenue do I need to break even?",
  "Which branch needs attention?",
  "What are my three biggest growth opportunities?",
];
