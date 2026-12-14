import { describe, it, expect } from "vitest";
import { autoMap, validateRows, lookupMap, templateCSV, IMPORT_KINDS, type Lookups } from "@/lib/import";
import { EXPENSE_CATEGORIES } from "@/lib/constants";

const lk: Lookups = {
  services: lookupMap([{ id: "s1", name: "General Consultation" }]),
  doctors: lookupMap([{ id: "d1", name: "Dr. Priya Nair" }]),
  branches: lookupMap([{ id: "b1", name: "Indiranagar" }]),
  channels: lookupMap([{ id: "c1", name: "Google Maps" }]),
  categories: [...EXPENSE_CATEGORIES],
};

describe("CSV import", () => {
  it("auto-maps common column names without reusing a column", () => {
    const m = autoMap("transactions", ["Invoice No", "Bill Date", "Amount", "Discount", "Paid", "Service", "Doctor", "Branch", "Source", "Patient"]);
    expect(m).toMatchObject({ externalRef: "Invoice No", date: "Bill Date", gross: "Amount", discount: "Discount", paid: "Paid", channel: "Source", patientCode: "Patient" });
    expect(new Set(Object.values(m)).size).toBe(Object.values(m).length);
  });
  it("templates round-trip through auto-mapping", () => {
    for (const k of Object.keys(IMPORT_KINDS) as (keyof typeof IMPORT_KINDS)[]) {
      const header = templateCSV(k).split("\n")[0].split(",");
      const m = autoMap(k, header);
      for (const f of IMPORT_KINDS[k].fields) expect(m[f.key]).toBe(f.key);
    }
  });
  it("validates and converts a good row", () => {
    const { valid, errors } = validateRows("transactions", [{ id: "INV-1", d: "2026-12-10", g: "₹1,500.50", s: "general consultation", doc: "DR. PRIYA NAIR", p: "P-001" }], { externalRef: "id", date: "d", gross: "g", service: "s", doctor: "doc", patientCode: "p" }, lk);
    expect(errors).toEqual([]);
    expect(valid[0]).toMatchObject({ externalRef: "INV-1", gross: "1500.50", serviceId: "s1", doctorId: "d1", patientCode: "P-001" });
  });
  it("reports row-level problems", () => {
    const { valid, errors } = validateRows("transactions", [{ d: "31/13/2026", g: "abc", s: "Botox" }, { d: "", g: "10" }], { date: "d", gross: "g", service: "s" }, lk);
    expect(valid).toHaveLength(0);
    expect(errors.map((e) => e.row)).toEqual([2, 2, 2, 3]);
    expect(errors.find((e) => e.field === "Date" && e.row === 3)!.message).toMatch(/missing/);
  });
  it("accepts DD/MM/YYYY and rejects impossible dates", () => {
    const ok = validateRows("expenses", [{ d: "28/02/2026", c: "rent", a: "10" }], { date: "d", category: "c", amount: "a" }, lk);
    expect(ok.errors).toEqual([]);
    const bad = validateRows("expenses", [{ d: "31/02/2026", c: "rent", a: "10" }], { date: "d", category: "c", amount: "a" }, lk);
    expect(bad.errors[0].field).toBe("Date");
  });
  it("converts clinic-local time to UTC", () => {
    const { valid } = validateRows("appointments", [{ t: "2026-12-10 10:30", s: "completed" }], { scheduledAt: "t", status: "s" }, lk, () => 330);
    expect((valid[0].scheduledAt as Date).toISOString()).toBe("2026-12-10T05:00:00.000Z");
    expect(valid[0].status).toBe("COMPLETED");
  });
  it("flags duplicate record IDs within a file", () => {
    const r = validateRows("expenses", [{ id: "E1", d: "2026-11-01", c: "rent", a: "1" }, { id: "E1", d: "2026-11-02", c: "rent", a: "2" }], { externalRef: "id", date: "d", category: "c", amount: "a" }, lk);
    expect(r.valid).toHaveLength(1);
    expect(r.duplicatesInFile).toBe(1);
  });
  it("rejects patient names in the patient code column and discounts above the charge", () => {
    const r = validateRows("transactions", [{ d: "2026-11-01", g: "100", x: "50", p: "Ravi Kumar" }, { d: "2026-11-01", g: "100", x: "150" }], { date: "d", gross: "g", discount: "x", patientCode: "p" }, lk);
    expect(r.errors.map((e) => e.field)).toEqual(["Patient code", "Discount"]);
  });
});
