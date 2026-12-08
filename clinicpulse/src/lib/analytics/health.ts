/**
 * Clinic Health Score (0-100) - a BUSINESS performance indicator, never a clinical quality rating.
 *
 * Five categories, each scored 0-20 by linear interpolation between a "weak" and "strong" threshold:
 *  - Financial health      : operating margin            0% -> 0 pts, 30% -> 20 pts
 *  - Patient acquisition   : enquiry-to-booking %       20% -> 0 pts, 70% -> 20 pts
 *  - Patient retention     : 90-day cohort return %     10% -> 0 pts, 50% -> 20 pts
 *  - Operational efficiency: appointment utilisation    30% -> 0 pts, 85% -> 20 pts
 *  - Revenue growth        : revenue vs previous period -20% -> 0 pts, +20% -> 20 pts
 * Categories without enough data are excluded; the total is rescaled to 100 from the categories that
 * have data. If fewer than 3 categories have data the score is "Not enough data".
 */
import type { Snapshot } from "./snapshot";

export type HealthCategory = {
  key: string;
  label: string;
  input: number | null;
  inputLabel: string;
  score: number | null; // 0-20
  rule: string;
};

export type HealthScore = { score: number | null; categories: HealthCategory[]; available: number };

export function scale(value: number | null, weak: number, strong: number): number | null {
  if (value === null) return null;
  const t = (value - weak) / (strong - weak);
  return Math.round(Math.max(0, Math.min(1, t)) * 20 * 10) / 10;
}

type HealthInputs = { margin: number | null; conversion: number | null; retention: number | null; utilisation: number | null; growth: number | null };

export function healthFromInputs(i: HealthInputs): HealthScore {
  const categories: HealthCategory[] = [
    { key: "financial", label: "Financial health", input: i.margin, inputLabel: "Operating margin", score: scale(i.margin, 0, 30), rule: "0% margin = 0 pts, 30%+ = 20 pts" },
    { key: "acquisition", label: "Patient acquisition", input: i.conversion, inputLabel: "Enquiries that booked", score: scale(i.conversion, 20, 70), rule: "20% = 0 pts, 70%+ = 20 pts" },
    { key: "retention", label: "Patient retention", input: i.retention, inputLabel: "New patients who returned within 90 days", score: scale(i.retention, 10, 50), rule: "10% = 0 pts, 50%+ = 20 pts" },
    { key: "operations", label: "Operational efficiency", input: i.utilisation, inputLabel: "Appointment time used", score: scale(i.utilisation, 30, 85), rule: "30% = 0 pts, 85%+ = 20 pts" },
    { key: "growth", label: "Revenue growth", input: i.growth, inputLabel: "Revenue change vs previous period", score: scale(i.growth, -20, 20), rule: "-20% = 0 pts, +20% or more = 20 pts" },
  ];
  const have = categories.filter((c) => c.score !== null);
  if (have.length < 3) return { score: null, categories, available: have.length };
  const raw = have.reduce((a, c) => a + (c.score as number), 0);
  return { score: Math.round((raw / (have.length * 20)) * 100), categories, available: have.length };
}

export function healthScore(s: Snapshot): { current: HealthScore; previous: HealthScore } {
  return {
    current: healthFromInputs({ margin: s.cur.margin, conversion: s.cur.funnel.enquiryToBooking, retention: s.retention.rate, utilisation: s.cur.util.pct, growth: s.revenueGrowth }),
    previous: healthFromInputs({ margin: s.prev.margin, conversion: s.prev.funnel.enquiryToBooking, retention: s.retention.rate, utilisation: s.prev.util.pct, growth: null }),
  };
}

/** Three weakest categories (with data) - the main factors holding the score down. */
export function topFactors(h: HealthScore) {
  return h.categories.filter((c) => c.score !== null).sort((a, b) => (a.score as number) - (b.score as number)).slice(0, 3);
}
