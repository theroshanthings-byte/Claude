/**
 * Simple, explainable revenue forecast for the next 30 days.
 * Expected = average of the last 3 full months of revenue, adjusted by the month-on-month trend
 * (capped at ±15%), with a floor of the value of appointments already booked.
 * Conservative = expected × (1 − spread); Optimistic = expected × (1 + spread),
 * where spread = the variability (coefficient of variation) of those months, between 5% and 30%.
 * Confidence: High if variability < 10% and 3 months of data, Medium < 20%, otherwise Low.
 * A forecast is never guaranteed revenue.
 */
import Decimal from "decimal.js";

export type Forecast = {
  expected: Decimal; conservative: Decimal; optimistic: Decimal; bookedValue: Decimal;
  confidence: "High" | "Medium" | "Low"; assumptions: string[]; monthsUsed: number;
} | null;

export function forecastNext30(monthlyRevenue: Decimal[], bookedValue: Decimal): Forecast {
  const months = monthlyRevenue.filter((m) => m.gt(0)).slice(-3);
  if (months.length < 2) return null;
  const avg = months.reduce((a, b) => a.plus(b), new Decimal(0)).div(months.length);
  const first = months[0];
  const last = months[months.length - 1];
  const rawTrend = first.isZero() ? 0 : last.minus(first).div(first).div(months.length - 1).toNumber();
  const trend = Math.max(-0.15, Math.min(0.15, rawTrend));
  let expected = avg.times(1 + trend);
  if (expected.lt(bookedValue)) expected = bookedValue;
  const variance = months.reduce((a, m) => a + Math.pow(m.minus(avg).toNumber(), 2), 0) / months.length;
  const cv = avg.isZero() ? 1 : Math.sqrt(variance) / avg.toNumber();
  const spread = Math.max(0.05, Math.min(0.3, cv));
  const confidence = months.length === 3 && cv < 0.1 ? "High" : cv < 0.2 ? "Medium" : "Low";
  return {
    expected: expected.toDecimalPlaces(0),
    conservative: Decimal.max(bookedValue, expected.times(1 - spread)).toDecimalPlaces(0),
    optimistic: expected.times(1 + spread).toDecimalPlaces(0),
    bookedValue: bookedValue.toDecimalPlaces(0),
    confidence,
    monthsUsed: months.length,
    assumptions: [
      `Based on the average of the last ${months.length} full months of revenue.`,
      `Month-on-month trend applied: ${(trend * 100).toFixed(1)}% (limited to ±15%).`,
      `Range reflects how much monthly revenue varied (±${Math.round(spread * 100)}%).`,
      "Appointments already booked for the next 30 days set the minimum, valued at list price.",
      "Assumes no major change in prices, doctors' hours or marketing.",
    ],
  };
}
