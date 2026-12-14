/**
 * Report definitions. Each report = plain-English summary + tables. The same tables feed the
 * print/PDF view and the CSV export, so both always match.
 */
import type { Snapshot } from "./analytics/snapshot";
import type { Recommendation } from "./advisor/rules";
import type { HealthScore } from "./analytics/health";
import Decimal from "decimal.js";

export type Fmt = { money: (v: Decimal | number | string) => string; pct: (v: number | null) => string; date: (d: Date | null) => string };
export type ReportTable = { title: string; columns: string[]; rows: (string | number)[][] };
export type Report = { key: string; title: string; summary: string[]; tables: ReportTable[] };

export const REPORTS: { key: string; title: string; period: string; description: string }[] = [
  { key: "daily", title: "Daily clinic summary", period: "today", description: "Today's appointments, collections and enquiries." },
  { key: "weekly", title: "Weekly clinic performance", period: "week", description: "This week compared with last week." },
  { key: "monthly", title: "Monthly business performance", period: "last_month", description: "Full picture of last month." },
  { key: "revenue", title: "Revenue report", period: "month", description: "Where revenue came from: services, doctors, branches, sources." },
  { key: "expenses", title: "Expense report", period: "month", description: "Spending by category, fixed vs variable, unpaid bills." },
  { key: "marketing", title: "Marketing performance", period: "quarter", description: "Spend, enquiries and revenue by source." },
  { key: "acquisition", title: "Patient acquisition report", period: "month", description: "Enquiry funnel and lost reasons." },
  { key: "utilisation", title: "Appointment utilisation report", period: "month", description: "How much appointment time is used, by day and doctor." },
  { key: "doctors", title: "Doctor performance report", period: "month", description: "Operational metrics per doctor (not clinical quality)." },
  { key: "growth", title: "Clinic growth report", period: "quarter", description: "Health score, recommendations and growth priorities." },
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function buildReport(key: string, s: Snapshot, recs: Recommendation[], health: HealthScore, f: Fmt): Report | null {
  const def = REPORTS.find((r) => r.key === key);
  if (!def) return null;
  const c = s.cur;
  const overview: ReportTable = {
    title: "Key numbers",
    columns: ["Measure", "This period", "Previous period"],
    rows: [
      ["Revenue (" + s.basis + ", ex-tax)", f.money(c.revenue), f.money(s.prev.revenue)],
      ["Expenses", f.money(c.exp.total), f.money(s.prev.exp.total)],
      ["Operating profit", c.profit === null ? "Not enough data" : f.money(c.profit), s.prev.profit === null ? "Not enough data" : f.money(s.prev.profit)],
      ["Outstanding payments", f.money(c.rev.outstanding), f.money(s.prev.rev.outstanding)],
      ["Enquiries", c.funnel.total, s.prev.funnel.total],
      ["Enquiries that booked", f.pct(c.funnel.enquiryToBooking), f.pct(s.prev.funnel.enquiryToBooking)],
      ["Completed appointments", c.appts.completed, s.prev.appts.completed],
      ["Missed appointments (of confirmed)", f.pct(c.appts.missedRate), f.pct(s.prev.appts.missedRate)],
      ["Appointment time used", f.pct(c.util.pct), f.pct(s.prev.util.pct)],
    ],
  };
  const services: ReportTable = { title: "Services", columns: ["Service", "Appointments", "Completed", "Revenue", "Avg bill", "Gross contribution", "Change vs previous"], rows: s.services.map((x) => [x.name, x.appointments, x.completed, f.money(x.revenue), x.avgValue ? f.money(x.avgValue) : "—", x.contribution ? f.money(x.contribution) : "Not set", x.growth === null ? "—" : `${x.growth}%`]) };
  const doctors: ReportTable = { title: "Doctors (operational metrics only)", columns: ["Doctor", "Completed", "Attendance", "Missed", "Time used", "Unused hours", "Attributed revenue"], rows: s.doctors.map((d) => [d.name, d.completed, f.pct(d.attendanceRate), f.pct(d.missedRate), f.pct(d.utilisation), d.unusedHours ?? "—", f.money(d.revenue)]) };
  const branches: ReportTable = { title: "Branches", columns: ["Branch", "Revenue", "Expenses", "Profit", "Time used", "Enquiry conversion"], rows: s.branches.map((b) => [b.name, f.money(b.revenue), f.money(b.expenses), f.money(b.profit), f.pct(b.utilisation), f.pct(b.conversion)]) };
  const channels: ReportTable = { title: "Patient sources", columns: ["Source", "Enquiries", "Booked", "New patients", "Revenue", "Spend", "Cost per new patient", "Revenue ÷ spend"], rows: s.channels.map((x) => [x.name, x.enquiries, x.booked, x.newPatients, f.money(x.revenue), f.money(x.spend), x.costPerPatient ? f.money(x.costPerPatient) : "—", x.revenueToSpend === null ? "—" : `${x.revenueToSpend}×`]) };
  const expenses: ReportTable = { title: "Expenses by category", columns: ["Category", "Amount"], rows: [...c.exp.byCategory.entries()].sort((a, b) => b[1].comparedTo(a[1])).map(([k, v]) => [k.replace(/_/g, " "), f.money(v)]) };
  const recTable: ReportTable = { title: "Recommendations", columns: ["Priority", "Recommendation", "Action", "Estimated impact"], rows: recs.map((r) => [r.priority, r.title, r.action, r.impact?.amount ? f.money(r.impact.amount) + " (estimate)" : "—"]) };
  const weekday: ReportTable = { title: "Appointment time used by weekday", columns: ["Day", "Available hours", "Used hours", "Used %"], rows: s.weekdayUtil.filter((w) => w.available > 0).map((w) => [DAYS[w.weekday], Math.round(w.available / 60), Math.round(w.occupied / 60), f.pct(w.pct)]) };
  const funnel: ReportTable = { title: "Enquiry funnel", columns: ["Stage", "Count"], rows: [["Enquiries received", c.funnel.total], ["Contacted", c.funnel.contacted], ["Booked", c.funnel.booked], ["Still open", c.funnel.open], ["Lost", c.funnel.lost]] };
  const lost: ReportTable = { title: "Reasons enquiries were lost", columns: ["Reason", "Count"], rows: c.funnel.lostReasons };

  const growthLine = s.revenueGrowth === null ? "There is no previous-period revenue to compare with." : `Revenue ${s.revenueGrowth >= 0 ? "rose" : "fell"} ${Math.abs(s.revenueGrowth)}% to ${f.money(c.revenue)}.`;
  const profitLine = c.profit === null ? "Operating profit needs both revenue and expenses for the period." : `After ${f.money(c.exp.total)} of expenses, operating profit was ${f.money(c.profit)} (${c.margin}% margin). This is accounting profit, not cash in the bank.`;
  const convLine = c.funnel.enquiryToBooking === null ? "No enquiries were recorded." : `${c.funnel.total} enquiries came in and ${c.funnel.enquiryToBooking}% booked an appointment; ${c.funnel.open} are still open.`;
  const apptLine = `${c.appts.completed} appointments were completed. ${c.appts.missedRate === null ? "" : `${c.appts.missedRate}% of confirmed appointments were missed. `}${c.util.pct === null ? "" : `${c.util.pct}% of available doctor time was used.`}`;
  const top = recs[0] ? `Top priority: ${recs[0].title.toLowerCase()} — ${recs[0].action}` : "No major issues were found in the available data.";

  switch (key) {
    case "daily": case "weekly": case "monthly":
      return { key, title: def.title, summary: [growthLine, profitLine, convLine, apptLine, top], tables: key === "monthly" ? [overview, services, doctors, branches, channels, recTable] : [overview, recTable] };
    case "revenue":
      return { key, title: def.title, summary: [growthLine, `${f.money(c.rev.outstanding)} has been billed but not yet collected (collection rate ${f.pct(c.collectionRate)}).`, `Discounts given: ${f.money(c.rev.discounts)}. Refunds: ${f.money(c.rev.refunds)}. Tax collected (not revenue): ${f.money(c.rev.taxes)}.`, "Gross contribution = service revenue minus its direct cost; it is not profit."], tables: [overview, services, doctors, branches, channels] };
    case "expenses":
      return { key, title: def.title, summary: [`Expenses were ${f.money(c.exp.total)} (${s.expenseGrowth === null ? "no comparison" : `${s.expenseGrowth}% vs previous`}).`, `Fixed costs ${f.money(c.exp.fixed)}, variable costs ${f.money(c.exp.variable)}; ${f.money(c.exp.unpaid)} is still owed to suppliers.`, s.breakEven ? `Estimated break-even revenue for the period: ${f.money(s.breakEven)}.` : "Break-even could not be estimated.", profitLine], tables: [expenses, overview] };
    case "marketing":
      return { key, title: def.title, summary: ["Revenue ÷ spend compares revenue attributed to a source with what was spent on it. It is not profit ROI.", "Attribution uses the source recorded for each patient's first contact. Data is manually entered or demo data unless an integration is connected.", ...s.channels.filter((x) => x.revenueToSpend !== null).sort((a, b) => (b.revenueToSpend as number) - (a.revenueToSpend as number)).slice(0, 1).map((x) => `Best revenue-to-spend: ${x.name} (${x.revenueToSpend}×).`)], tables: [channels] };
    case "acquisition":
      return { key, title: def.title, summary: [convLine, c.funnel.avgHoursToBooking !== null ? `On average it took ${c.funnel.avgHoursToBooking} hours from enquiry to booking.` : "Time to booking is not recorded.", c.funnel.lostReasons[0] ? `Most common reason for losing an enquiry: "${c.funnel.lostReasons[0][0]}".` : ""].filter(Boolean), tables: [funnel, lost, channels] };
    case "utilisation":
      return { key, title: def.title, summary: [apptLine, "Utilisation = minutes of completed appointments ÷ minutes doctors were scheduled to work (from each doctor's configured hours)."], tables: [weekday, doctors] };
    case "doctors":
      return { key, title: def.title, summary: ["These are scheduling and business measures only. They do not measure, and must not be used to judge, clinical quality.", "Revenue is attributed to the doctor who saw the patient. It should never be used to encourage additional treatments."], tables: [doctors] };
    case "growth":
      return { key, title: def.title, summary: [health.score === null ? "Clinic Health Score: not enough data." : `Clinic Health Score: ${health.score}/100 (business performance, not clinical quality).`, growthLine, top], tables: [{ title: "Health score areas", columns: ["Area", "Value", "Points"], rows: health.categories.map((x) => [x.label, x.input === null ? "Not enough data" : `${x.input}%`, x.score === null ? "—" : `${x.score}/20`]) }, recTable] };
  }
  return null;
}

export function toCSV(report: Report): string {
  const esc = (v: string | number) => {
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // prevent CSV formula injection
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines: string[] = [esc(report.title), ""];
  for (const t of report.tables) {
    lines.push(esc(t.title), t.columns.map(esc).join(","), ...t.rows.map((r) => r.map(esc).join(",")), "");
  }
  return lines.join("\n");
}
