import Decimal from "decimal.js";

export type MoneyInput = Decimal | string | number | { toString(): string } | null | undefined;

/** Convert any DB/JS money value into a Decimal. Never use JS floats for money arithmetic. */
export function D(v: MoneyInput): Decimal {
  if (v === null || v === undefined) return new Decimal(0);
  if (v instanceof Decimal) return v;
  return new Decimal(v.toString());
}

export function sum(values: MoneyInput[]): Decimal {
  return values.reduce<Decimal>((acc, v) => acc.plus(D(v)), new Decimal(0));
}

/** Safe division: returns null when the denominator is zero or missing. */
export function div(a: MoneyInput, b: MoneyInput): Decimal | null {
  const den = D(b);
  if (den.isZero()) return null;
  return D(a).div(den);
}

/** Percentage a/b*100 or null when undefined. */
export function pct(a: MoneyInput, b: MoneyInput): number | null {
  const r = div(a, b);
  return r === null ? null : r.times(100).toDecimalPlaces(1).toNumber();
}

export function formatMoney(value: MoneyInput, currency: string, locale: string, opts: { compact?: boolean } = {}): string {
  const n = D(value).toDecimalPlaces(2).toNumber(); // display only
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: opts.compact ? 1 : 0,
    notation: opts.compact ? "compact" : "standard",
  }).format(n);
}

export function formatNumber(value: number | null | undefined, locale: string): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
}
