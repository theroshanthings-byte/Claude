export type RegionPreset = {
  country: "IN" | "US";
  currency: string;
  locale: string;
  timezone: string;
  dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY";
  phoneExample: string;
};

export const REGIONS: Record<"IN" | "US", RegionPreset> = {
  IN: { country: "IN", currency: "INR", locale: "en-IN", timezone: "Asia/Kolkata", dateFormat: "DD/MM/YYYY", phoneExample: "+91 98765 43210" },
  US: { country: "US", currency: "USD", locale: "en-US", timezone: "America/New_York", dateFormat: "MM/DD/YYYY", phoneExample: "+1 (555) 123-4567" },
};

export const US_TIMEZONES = ["America/New_York", "America/Chicago", "America/Denver", "America/Phoenix", "America/Los_Angeles", "America/Anchorage", "Pacific/Honolulu"];

export function isValidPhone(phone: string, country: "IN" | "US"): boolean {
  const digits = phone.replace(/\D/g, "");
  if (country === "IN") return /^(91)?[6-9]\d{9}$/.test(digits);
  return /^(1)?[2-9]\d{2}[2-9]\d{6}$/.test(digits);
}

/** Calendar parts of an instant in a given IANA timezone. */
export function zonedParts(date: Date, timeZone: string) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", weekday: "short", hourCycle: "h23",
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return { year: +p.year, month: +p.month, day: +p.day, hour: +p.hour, minute: +p.minute, second: +p.second, weekday: wd };
}

/** UTC instant for a wall-clock time in a timezone. */
export function zonedTimeToUtc(year: number, month: number, day: number, hour: number, minute: number, timeZone: string): Date {
  const guess = new Date(Date.UTC(year, month - 1, day, hour, minute));
  const p = zonedParts(guess, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  const offset = asUtc - guess.getTime();
  return new Date(guess.getTime() - offset);
}

export function formatDate(date: Date | string | null | undefined, dateFormat: string, timeZone: string): string {
  if (!date) return "—";
  const p = zonedParts(new Date(date), timeZone);
  const dd = String(p.day).padStart(2, "0");
  const mm = String(p.month).padStart(2, "0");
  return dateFormat === "MM/DD/YYYY" ? `${mm}/${dd}/${p.year}` : `${dd}/${mm}/${p.year}`;
}
