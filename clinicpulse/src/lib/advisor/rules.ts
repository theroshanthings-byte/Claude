/**
 * Rules-based Growth Advisor. Every recommendation is computed from the clinic's own measured data.
 * A rule only fires when its inputs exist - missing data produces no recommendation, never a guess.
 * Financial impacts are clearly labelled ESTIMATES with the arithmetic shown.
 * Rules never suggest additional treatments to raise revenue and never use clinical data.
 */
import Decimal from "decimal.js";
import { D } from "../money";
import type { Snapshot } from "../analytics/snapshot";

export type Priority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type Recommendation = {
  key: string;
  area: "Enquiries" | "Appointments" | "Revenue" | "Expenses" | "Marketing" | "Capacity" | "Retention" | "Reputation" | "Branches";
  title: string;
  problem: string;
  evidence: string[]; // measured facts
  whyItMatters: string;
  action: string;
  priority: Priority;
  impact: { amount: Decimal | null; explanation: string } | null; // estimate
  confidence: "High" | "Medium" | "Low";
  dueInDays: number;
  successMeasure: string;
};

export type Fmt = { money: (v: Decimal | number) => string };

const PRIORITY_ORDER: Record<Priority, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

/** Priority from estimated impact as a share of period revenue. */
export function priorityFromImpact(impact: Decimal | null, revenue: Decimal, fallback: Priority = "MEDIUM"): Priority {
  if (impact === null || revenue.lte(0)) return fallback;
  const share = impact.div(revenue).toNumber();
  if (share >= 0.1) return "CRITICAL";
  if (share >= 0.05) return "HIGH";
  if (share >= 0.02) return "MEDIUM";
  return "LOW";
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function generateRecommendations(s: Snapshot, fmt: Fmt): Recommendation[] {
  const out: Recommendation[] = [];
  const revenue = s.cur.revenue;
  const avgRev = s.cur.avgRevenuePerCompleted; // per completed appointment
  const f = s.cur.funnel;
  const a = s.cur.appts;
  const attendance = a.attendanceRate !== null ? a.attendanceRate / 100 : null;

  // 1. Enquiry conversion
  if (f.total >= 10 && f.enquiryToBooking !== null && f.enquiryToBooking < 60) {
    const target = 60;
    const extraBookings = Math.floor((f.total * target) / 100) - f.booked;
    const impact = avgRev && attendance !== null ? avgRev.times(extraBookings).times(attendance).toDecimalPlaces(0) : null;
    out.push({
      key: "enquiry-conversion",
      area: "Enquiries",
      title: "Turn more enquiries into appointments",
      problem: `${f.total} enquiries came in, but only ${f.booked} booked an appointment (${f.enquiryToBooking}%).`,
      evidence: [`${f.open} enquiries are still open with no booking`, `${f.lost} enquiries were marked lost`, f.avgHoursToBooking !== null ? `Average time from enquiry to booking: ${f.avgHoursToBooking} hours` : "Time to booking not recorded"],
      whyItMatters: "These people already chose to contact your clinic. Converting existing enquiries usually costs less than generating new ones.",
      action: "Call back every new enquiry within 2 hours during working hours, and review open enquiries daily at the front desk.",
      priority: "MEDIUM",
      impact: impact ? { amount: impact, explanation: `Estimate: reaching ${target}% conversion = ${extraBookings} more bookings × ${Math.round((attendance ?? 0) * 100)}% attendance × ${fmt.money(avgRev!)} average revenue per completed appointment.` } : null,
      confidence: f.total >= 50 ? "Medium" : "Low",
      dueInDays: 14,
      successMeasure: `Enquiry-to-booking rate rises above ${target}% next month.`,
    });
  }

  // 2. Missed appointments
  if (a.missedRate !== null && a.missedRate > 8 && a.noShow >= 5) {
    const targetRate = 5;
    const confirmedApprox = a.noShow / (a.missedRate / 100);
    const avoidable = Math.max(0, Math.round(a.noShow - (confirmedApprox * targetRate) / 100));
    const impact = avgRev ? avgRev.times(avoidable).toDecimalPlaces(0) : null;
    out.push({
      key: "missed-appointments",
      area: "Appointments",
      title: "Reduce missed appointments",
      problem: `${a.missedRate}% of confirmed appointments were missed (${a.noShow} no-shows).`,
      evidence: [`${a.noShow} no-shows in this period`, `Previous period missed rate: ${s.prev.appts.missedRate ?? "not enough data"}%`],
      whyItMatters: "Each missed appointment is clinical time that could have been offered to another patient.",
      action: "Send a reminder the day before (manually or via a configured messaging tool) and keep a short waiting list to fill gaps.",
      priority: "MEDIUM",
      impact: impact ? { amount: impact, explanation: `Estimate: bringing missed rate to ${targetRate}% recovers about ${avoidable} visits × ${fmt.money(avgRev!)}.` } : null,
      confidence: "Medium",
      dueInDays: 14,
      successMeasure: `Missed-appointment rate below ${targetRate}% within 60 days.`,
    });
  }

  // 3. Outstanding collections
  const outstandingShare = s.cur.rev.billed.gt(0) ? s.cur.rev.outstanding.div(s.cur.rev.billed).times(100).toNumber() : null;
  if (outstandingShare !== null && outstandingShare > 5) {
    const rising = s.cur.rev.outstanding.gt(s.prev.rev.outstanding);
    out.push({
      key: "outstanding-payments",
      area: "Revenue",
      title: "Collect outstanding payments",
      problem: `${fmt.money(s.cur.rev.outstanding)} billed this period has not been collected yet (${Math.round(outstandingShare)}% of billed revenue).`,
      evidence: [`Collected ${s.cur.collectionRate ?? "—"}% of billed revenue`, `Previous period outstanding: ${fmt.money(s.prev.rev.outstanding)}${rising ? " (now higher)" : ""}`],
      whyItMatters: "Unpaid bills are revenue you have earned but cannot use to pay salaries or rent. This affects cash flow, not profit.",
      action: "Review the outstanding list weekly, take payment at the end of each visit, and offer clear payment options.",
      priority: rising ? "HIGH" : "MEDIUM",
      impact: { amount: s.cur.rev.outstanding.toDecimalPlaces(0), explanation: "Cash that could be collected (already billed - this is not new revenue)." },
      confidence: "High",
      dueInDays: 7,
      successMeasure: "Outstanding amount falls below 5% of billed revenue.",
    });
  }

  // 4. Marketing channels: low revenue-to-spend
  for (const c of s.channels) {
    if (c.spend.lte(0) || c.revenueToSpend === null) continue;
    if (c.revenueToSpend < 1.5) {
      out.push({
        key: `channel-low-return-${c.channelId}`,
        area: "Marketing",
        title: `Review spending on ${c.name}`,
        problem: `${c.name} brought in ${fmt.money(c.revenue)} of attributed revenue for ${fmt.money(c.spend)} spent (${c.revenueToSpend}× revenue-to-spend).`,
        evidence: [`${c.enquiries} enquiries, ${c.booked} bookings, ${c.newPatients} new patients`, c.costPerPatient ? `Cost per new patient: ${fmt.money(c.costPerPatient)}` : "No new patients attributed"],
        whyItMatters: "Revenue-to-spend below 1.5× usually means this channel costs more than it contributes once other costs are included. This is a revenue ratio, not profit.",
        action: `Pause or reduce the lowest-performing ${c.name} campaigns for 30 days and move budget to the channel with the best revenue-to-spend ratio. Re-check attribution first.`,
        priority: "MEDIUM",
        impact: { amount: c.spend.minus(c.revenue.div(1.5)).toDecimalPlaces(0), explanation: "Estimate: spend above the level that 1.5× revenue-to-spend would justify." },
        confidence: c.enquiries >= 15 ? "Medium" : "Low",
        dueInDays: 21,
        successMeasure: `Revenue-to-spend for ${c.name} above 1.5× or spend reduced.`,
      });
    }
  }

  // 5. Channels with many enquiries but few bookings
  for (const c of s.channels) {
    if (c.enquiries >= 10 && c.conversion !== null && c.conversion < 35) {
      out.push({
        key: `channel-low-conversion-${c.channelId}`,
        area: "Enquiries",
        title: `${c.name} enquiries rarely book`,
        problem: `${c.enquiries} enquiries from ${c.name}, but only ${c.booked} booked (${c.conversion}%).`,
        evidence: [`Clinic-wide booking rate: ${f.enquiryToBooking ?? "—"}%`],
        whyItMatters: "A channel that generates interest but few bookings may be attracting the wrong audience or showing unclear information (prices, timings, location).",
        action: `Check what ${c.name} enquirers ask about and update the listing or ad with clear timings, services and booking steps.`,
        priority: "LOW",
        impact: null,
        confidence: "Low",
        dueInDays: 30,
        successMeasure: `${c.name} booking rate above ${Math.min(60, (f.enquiryToBooking ?? 40))}%.`,
      });
    }
  }

  // 6. Underused weekdays
  const weekdays = s.weekdayUtil.filter((w) => w.available > 0 && w.pct !== null);
  if (weekdays.length >= 3) {
    const low = weekdays.filter((w) => (w.pct as number) < 45).sort((x, y) => (x.pct as number) - (y.pct as number)).slice(0, 2);
    if (low.length) {
      const unusedHours = Math.round(low.reduce((acc, w) => acc + (w.available - w.occupied), 0) / 60);
      out.push({
        key: "underused-weekdays",
        area: "Capacity",
        title: `${low.map((w) => WEEKDAYS[w.weekday]).join(" and ")} schedules are under-used`,
        problem: `Less than half of available appointment time is used on ${low.map((w) => `${WEEKDAYS[w.weekday]} (${w.pct}%)`).join(", ")}.`,
        evidence: [`About ${unusedHours} unused doctor-hours on these days in this period`, `Busiest day: ${WEEKDAYS[[...weekdays].sort((x, y) => (y.pct as number) - (x.pct as number))[0].weekday]}`],
        whyItMatters: "Doctors and staff are paid for these hours either way. Matching availability to demand lowers cost per visit and shortens waits on busy days.",
        action: "Move some availability from quiet days to busy days, or offer quiet-day slots first when patients book.",
        priority: "MEDIUM",
        impact: null,
        confidence: "Medium",
        dueInDays: 30,
        successMeasure: "Utilisation on these days above 60%.",
      });
    }
  }

  // 7. Doctors with unused capacity
  for (const d of s.doctors) {
    if (d.utilisation !== null && d.utilisation < 50 && d.availableHours >= 20) {
      out.push({
        key: `doctor-capacity-${d.id}`,
        area: "Capacity",
        title: `${d.name} has unused appointment time`,
        problem: `${d.name}'s schedule was ${d.utilisation}% used (${d.unusedHours} unused hours).`,
        evidence: [`${d.completed} completed appointments`, `Clinic-wide utilisation: ${s.cur.util.pct ?? "—"}%`],
        whyItMatters: "This is about scheduling and demand, not about clinical quality. Unused hours may mean too many slots on the calendar or too few bookings directed there.",
        action: `Review ${d.name}'s session times against demand, and make their open slots visible to the front desk and online booking.`,
        priority: "LOW",
        impact: null,
        confidence: "Medium",
        dueInDays: 30,
        successMeasure: `${d.name}'s utilisation above 60%.`,
      });
    }
  }

  // 8. Revenue decline
  if (s.revenueGrowth !== null && s.revenueGrowth <= -5) {
    const drop = s.prev.revenue.minus(revenue);
    const drivers = s.services.filter((x) => x.growth !== null && x.growth < -10).slice(0, 3).map((x) => `${x.name} (${x.growth}%)`);
    out.push({
      key: "revenue-decline",
      area: "Revenue",
      title: "Revenue is down compared with the previous period",
      problem: `Revenue fell ${Math.abs(s.revenueGrowth)}% (${fmt.money(drop)} less than the previous period).`,
      evidence: [
        `Completed appointments: ${a.completed} vs ${s.prev.appts.completed}`,
        drivers.length ? `Biggest service declines: ${drivers.join(", ")}` : "No single service explains the drop",
        `Enquiries: ${f.total} vs ${s.prev.funnel.total}`,
      ],
      whyItMatters: "A sustained drop usually shows up first in enquiries or bookings. Finding the stage that changed tells you where to act.",
      action: "Compare enquiries, bookings and attendance with last period to find which stage dropped, then focus on that stage.",
      priority: s.revenueGrowth <= -15 ? "CRITICAL" : "HIGH",
      impact: { amount: drop.toDecimalPlaces(0), explanation: "Measured difference from previous period." },
      confidence: "High",
      dueInDays: 7,
      successMeasure: "Revenue returns to the previous period's level.",
    });
  }

  // 9. Expenses growing faster than revenue
  if (s.expenseGrowth !== null && s.revenueGrowth !== null && s.expenseGrowth - s.revenueGrowth > 10 && s.cur.exp.total.gt(0)) {
    const topCat = [...s.cur.exp.byCategory.entries()].sort((x, y) => y[1].comparedTo(x[1]))[0];
    out.push({
      key: "expense-growth",
      area: "Expenses",
      title: "Costs are growing faster than revenue",
      problem: `Expenses changed ${s.expenseGrowth}% while revenue changed ${s.revenueGrowth}%.`,
      evidence: [`Total expenses: ${fmt.money(s.cur.exp.total)}`, topCat ? `Largest category: ${topCat[0].replace(/_/g, " ")} (${fmt.money(topCat[1])})` : ""].filter(Boolean),
      whyItMatters: "If costs keep rising faster than revenue, operating profit shrinks even when the clinic is busy.",
      action: "Review the largest expense categories and any new recurring costs; renegotiate or cancel what is not needed.",
      priority: "MEDIUM",
      impact: null,
      confidence: "Medium",
      dueInDays: 30,
      successMeasure: "Expense growth at or below revenue growth next month.",
    });
  }

  // 10. Low operating margin
  if (s.cur.margin !== null && s.cur.margin < 15) {
    out.push({
      key: "low-margin",
      area: "Expenses",
      title: s.cur.margin < 0 ? "The clinic is operating at a loss this period" : "Operating margin is thin",
      problem: `Operating margin is ${s.cur.margin}% (operating profit ${fmt.money(s.cur.profit ?? 0)}).`,
      evidence: [s.breakEven ? `Estimated break-even revenue: ${fmt.money(s.breakEven)}` : "Break-even cannot be calculated from this data", `Revenue basis: ${s.basis}`],
      whyItMatters: "A thin margin leaves little room for slow months, equipment replacement or growth investment.",
      action: "Look at fixed costs and appointment utilisation together - unused paid hours are the most common cause.",
      priority: s.cur.margin < 0 ? "CRITICAL" : "HIGH",
      impact: null,
      confidence: "High",
      dueInDays: 30,
      successMeasure: "Operating margin above 15%.",
    });
  }

  // 11. Declining services
  for (const svc of s.services.filter((x) => x.growth !== null && x.growth <= -20 && x.prevAppointments >= 8).sort((x, y) => (x.growth as number) - (y.growth as number)).slice(0, 2)) {
    {
      out.push({
        key: `service-decline-${svc.id}`,
        area: "Revenue",
        title: `${svc.name} revenue is falling`,
        problem: `${svc.name} revenue changed ${svc.growth}% (${svc.appointments} vs ${svc.prevAppointments} appointments).`,
        evidence: [`Current revenue ${fmt.money(svc.revenue)} vs ${fmt.money(svc.prevRevenue)}`],
        whyItMatters: "A falling service can signal lower demand, availability problems or pricing that patients find unclear. It is not a reason to push the service on patients.",
        action: `Check ${svc.name} appointment availability and how it is described to enquirers; compare with nearby clinics' public information.`,
        priority: "LOW",
        impact: { amount: svc.prevRevenue.minus(svc.revenue).toDecimalPlaces(0), explanation: "Measured revenue difference from the previous period." },
        confidence: "Medium",
        dueInDays: 30,
        successMeasure: `${svc.name} appointments stabilise at previous level.`,
      });
    }
  }

  // 12. Follow-ups due (care continuity, not marketing)
  if (s.followUps.length >= 5) {
    out.push({
      key: "follow-ups-due",
      area: "Retention",
      title: "Patients are past their follow-up interval",
      problem: `${s.followUps.length} patients are at least 2 weeks past the follow-up interval your clinic set for their service, with no visit booked.`,
      evidence: [`Most overdue: ${s.followUps[0].daysOverdue} days`, `90-day return rate: ${s.retention.rate ?? "not enough data"}%`],
      whyItMatters: "Follow-up intervals are set by your clinic. A doctor or staff member should decide whether each patient actually needs contact - not every patient needs another visit.",
      action: "Have a clinician review the follow-up list weekly and decide who should be contacted. ClinicPulse does not send messages automatically.",
      priority: "MEDIUM",
      impact: null,
      confidence: "Medium",
      dueInDays: 14,
      successMeasure: "Follow-up list reviewed weekly; overdue count falls.",
    });
  }

  // 13. Reviews without response
  if (s.reviews.total >= 5 && s.reviews.responseRate !== null && s.reviews.responseRate < 60) {
    out.push({
      key: "review-responses",
      area: "Reputation",
      title: "Respond to more patient reviews",
      problem: `${s.reviews.unresponded} of ${s.reviews.total} reviews have no reply (${s.reviews.responseRate}% answered).`,
      evidence: [`Average rating: ${s.reviews.average ?? "—"}`],
      whyItMatters: "Prospective patients read replies as a sign of how the clinic treats people. Never include any patient health details in a public reply.",
      action: "Reply to new reviews within 3 days using the suggested drafts in Marketing (review before publishing - nothing is posted automatically).",
      priority: "LOW",
      impact: null,
      confidence: "Medium",
      dueInDays: 14,
      successMeasure: "Response rate above 80%.",
    });
  }

  // 14. Top lost-enquiry reason
  if (f.lost >= 5 && f.lostReasons.length) {
    const [reason, count] = f.lostReasons[0];
    out.push({
      key: "lost-reason",
      area: "Enquiries",
      title: `Most lost enquiries: "${reason}"`,
      problem: `${count} of ${f.lost} lost enquiries gave the reason "${reason}".`,
      evidence: f.lostReasons.slice(1, 3).map(([r, c]) => `${r}: ${c}`),
      whyItMatters: "The most common reason is usually the easiest to fix (timings, waiting time, unclear pricing).",
      action: `Discuss "${reason}" with the front desk team and agree one change to test for 30 days.`,
      priority: "LOW",
      impact: null,
      confidence: "Low",
      dueInDays: 30,
      successMeasure: `Fewer enquiries lost for "${reason}".`,
    });
  }

  // 15. Cancellation rate
  if (a.cancellationRate !== null && a.cancellationRate > 12 && a.cancelled >= 5) {
    out.push({
      key: "cancellations",
      area: "Appointments",
      title: "Many appointments are being cancelled",
      problem: `${a.cancellationRate}% of booked appointments were cancelled (${a.cancelled}).`,
      evidence: [`Previous period: ${s.prev.appts.cancellationRate ?? "—"}%`],
      whyItMatters: "Late cancellations leave gaps that are hard to fill.",
      action: "Ask for cancellations at least 24 hours ahead and offer the freed slot to the waiting list.",
      priority: "LOW",
      impact: null,
      confidence: "Medium",
      dueInDays: 30,
      successMeasure: "Cancellation rate below 10%.",
    });
  }

  // 16. Branch under-performance
  if (s.branches.length >= 2) {
    const withRate = s.branches.filter((b) => b.revenuePerHour !== null);
    if (withRate.length >= 2) {
      const sorted = [...withRate].sort((x, y) => (y.revenuePerHour as Decimal).comparedTo(x.revenuePerHour as Decimal));
      const best = sorted[0];
      const worst = sorted[sorted.length - 1];
      if ((worst.revenuePerHour as Decimal).lt((best.revenuePerHour as Decimal).times(0.75))) {
        out.push({
          key: `branch-gap-${worst.id}`,
          area: "Branches",
          title: `${worst.name} earns less per available hour`,
          problem: `${worst.name} generates ${fmt.money(worst.revenuePerHour as Decimal)} per available doctor-hour vs ${fmt.money(best.revenuePerHour as Decimal)} at ${best.name}.`,
          evidence: [`Utilisation: ${worst.utilisation ?? "—"}% vs ${best.utilisation ?? "—"}%`, `Enquiry conversion: ${worst.conversion ?? "—"}% vs ${best.conversion ?? "—"}%`],
          whyItMatters: "The gap usually comes from unused hours or lower booking rates, both of which can be managed.",
          action: `Compare ${worst.name}'s schedule and front-desk process with ${best.name}'s and adopt what works.`,
          priority: "MEDIUM",
          impact: null,
          confidence: "Medium",
          dueInDays: 30,
          successMeasure: `${worst.name}'s revenue per available hour within 25% of ${best.name}.`,
        });
      }
    }
  }

  // assign priority from impact when rule did not set an explicit high/critical level
  for (const r of out) {
    if (r.impact?.amount && r.priority !== "CRITICAL" && r.priority !== "HIGH" && !r.key.startsWith("service-decline")) {
      const p = priorityFromImpact(D(r.impact.amount), revenue, r.priority);
      if (PRIORITY_ORDER[p] < PRIORITY_ORDER[r.priority]) r.priority = p;
    }
  }
  return out.sort((x, y) => PRIORITY_ORDER[x.priority] - PRIORITY_ORDER[y.priority] || (y.impact?.amount ? D(y.impact.amount).toNumber() : 0) - (x.impact?.amount ? D(x.impact.amount).toNumber() : 0));
}
