/**
 * CSV import: field definitions, column auto-mapping and row validation.
 * Pure functions (no database) so they can be unit-tested. Names of services, doctors,
 * branches and sources are matched case-insensitively against the clinic's own lists.
 * Patients are identified only by a clinic patient code — never names or phone numbers.
 */
import Decimal from "decimal.js";

export type FieldType = "date" | "datetime" | "money" | "int" | "bool" | "text" | "service" | "doctor" | "branch" | "channel" | "status" | "category" | "patient";
export type FieldDef = { key: string; label: string; type: FieldType; required?: boolean; options?: string[] };
export type ImportKind = "appointments" | "transactions" | "expenses" | "enquiries";

const ref: FieldDef = { key: "externalRef", label: "Your record ID (prevents duplicates)", type: "text" };
export const IMPORT_KINDS: Record<ImportKind, { label: string; fields: FieldDef[]; example: string[] }> = {
  appointments: {
    label: "Appointments",
    fields: [ref, { key: "scheduledAt", label: "Date & time", type: "datetime", required: true }, { key: "status", label: "Status", type: "status", required: true, options: ["BOOKED", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"] }, { key: "service", label: "Service", type: "service" }, { key: "doctor", label: "Doctor", type: "doctor" }, { key: "branch", label: "Branch", type: "branch" }, { key: "patientCode", label: "Patient code", type: "patient" }, { key: "durationMin", label: "Duration (minutes)", type: "int" }, { key: "isNewPatient", label: "New patient (yes/no)", type: "bool" }],
    example: ["APT-1001", "2026-11-03 10:30", "COMPLETED", "General Consultation", "Dr. Example", "Main", "P-00001", "20", "yes"],
  },
  transactions: {
    label: "Bills & payments",
    fields: [ref, { key: "date", label: "Date", type: "date", required: true }, { key: "gross", label: "Charge before discount", type: "money", required: true }, { key: "discount", label: "Discount", type: "money" }, { key: "tax", label: "Tax", type: "money" }, { key: "refund", label: "Refund", type: "money" }, { key: "paid", label: "Amount paid", type: "money" }, { key: "service", label: "Service", type: "service" }, { key: "doctor", label: "Doctor", type: "doctor" }, { key: "branch", label: "Branch", type: "branch" }, { key: "channel", label: "Patient source", type: "channel" }, { key: "patientCode", label: "Patient code", type: "patient" }, { key: "isNewPatient", label: "New patient (yes/no)", type: "bool" }],
    example: ["INV-2001", "2026-11-03", "1500", "100", "0", "0", "1400", "General Consultation", "Dr. Example", "Main", "Google Maps", "P-00001", "no"],
  },
  expenses: {
    label: "Expenses",
    fields: [ref, { key: "date", label: "Date", type: "date", required: true }, { key: "category", label: "Category", type: "category", required: true }, { key: "amount", label: "Amount", type: "money", required: true }, { key: "paidAmount", label: "Amount paid", type: "money" }, { key: "vendor", label: "Vendor", type: "text" }, { key: "branch", label: "Branch", type: "branch" }, { key: "isFixed", label: "Fixed cost (yes/no)", type: "bool" }, { key: "isRecurring", label: "Recurring (yes/no)", type: "bool" }],
    example: ["EXP-301", "2026-11-01", "rent", "85000", "85000", "Landlord", "Main", "yes", "yes"],
  },
  enquiries: {
    label: "Enquiries / leads",
    fields: [ref, { key: "receivedAt", label: "Date received", type: "datetime", required: true }, { key: "status", label: "Status", type: "status", options: ["NEW", "CONTACTED", "BOOKED", "LOST"] }, { key: "channel", label: "Source", type: "channel" }, { key: "service", label: "Service asked about", type: "service" }, { key: "branch", label: "Branch", type: "branch" }, { key: "lostReason", label: "Lost reason", type: "text" }],
    example: ["ENQ-77", "2026-11-02 09:15", "BOOKED", "Instagram", "Dental Cleaning", "Main", ""],
  },
};

export const MAX_ROWS = 5000;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const SYNONYMS: Record<string, string[]> = {
  externalRef: ["id", "recordid", "invoice", "invoiceno", "invoicenumber", "billno", "billnumber", "ref", "reference", "appointmentid", "enquiryid", "leadid", "expenseid"],
  date: ["date", "billdate", "invoicedate", "expensedate", "paymentdate"],
  scheduledAt: ["date", "datetime", "appointmentdate", "appointmenttime", "scheduled", "slot"],
  receivedAt: ["date", "datetime", "enquirydate", "leaddate", "created", "createdat"],
  gross: ["amount", "total", "charge", "charges", "fee", "fees", "billamount", "grossamount", "price"],
  amount: ["amount", "total", "cost"],
  paid: ["paid", "amountpaid", "payment", "received"],
  paidAmount: ["paid", "amountpaid"],
  patientCode: ["patient", "patientid", "patientcode", "patientno", "mrn", "uhid"],
  channel: ["source", "leadsource", "channel", "referralsource"],
  doctor: ["doctor", "provider", "consultant", "practitioner"],
  service: ["service", "treatment", "procedure", "servicename"],
  isNewPatient: ["newpatient", "isnew", "new"],
};

/** Guess which CSV column feeds each field: exact names and common synonyms first, then a looser match. Each column is used once. */
export function autoMap(kind: ImportKind, headers: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  const used = new Set<string>();
  const fields = IMPORT_KINDS[kind].fields;
  const cands = (f: FieldDef) => [f.key, f.label, f.label.split(" (")[0], ...(SYNONYMS[f.key] ?? [])].map(norm);
  for (const pass of [0, 1] as const) {
    for (const f of fields) {
      if (out[f.key]) continue;
      const c = cands(f);
      const h = headers.find((x) => !used.has(x) && (pass === 0 ? c.includes(norm(x)) : norm(x).length > 3 && c.some((k) => k.length > 3 && norm(x).includes(k))));
      if (h) { out[f.key] = h; used.add(h); }
    }
  }
  return out;
}

export type Lookups = { services: Map<string, string>; doctors: Map<string, string>; branches: Map<string, string>; channels: Map<string, string>; categories: string[] };
export type RowError = { row: number; field: string; message: string };
export type CleanRow = Record<string, string | number | boolean | Date | null>;

export function lookupMap(items: { id: string; name: string }[]) {
  return new Map(items.map((i) => [norm(i.name), i.id]));
}

function parseDate(v: string, withTime: boolean): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(v.trim()) ?? null;
  const m2 = m ? null : /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?:[ T](\d{1,2}):(\d{2}))?/.exec(v.trim());
  let y: number, mo: number, d: number, h = withTime ? 9 : 12, mi = 0;
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; if (m[4]) { h = +m[4]; mi = +m[5]; } }
  else if (m2) { d = +m2[1]; mo = +m2[2]; y = +m2[3]; if (m2[4]) { h = +m2[4]; mi = +m2[5]; } } // DD/MM/YYYY
  else return null;
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, h, mi));
  return dt.getUTCDate() === d ? dt : null;
}

/**
 * Validate mapped rows. Dates are read as clinic-local wall time and returned as UTC instants
 * using `tzOffsetMin(date)` (minutes east of UTC) supplied by the caller.
 */
export function validateRows(kind: ImportKind, rows: Record<string, string>[], mapping: Record<string, string>, lk: Lookups, tzOffsetMin: (d: Date) => number = () => 0): { valid: CleanRow[]; errors: RowError[]; duplicatesInFile: number } {
  const defs = IMPORT_KINDS[kind].fields;
  const valid: CleanRow[] = [];
  const errors: RowError[] = [];
  const seen = new Set<string>();
  let duplicatesInFile = 0;
  rows.slice(0, MAX_ROWS).forEach((raw, i) => {
    const rowNo = i + 2; // +1 header, +1 one-based
    const out: CleanRow = {};
    const errs: RowError[] = [];
    for (const f of defs) {
      const col = mapping[f.key];
      const v = (col ? raw[col] ?? "" : "").trim();
      if (!v) { if (f.required) errs.push({ row: rowNo, field: f.label, message: "Required value is missing" }); out[f.key] = null; continue; }
      switch (f.type) {
        case "date": case "datetime": {
          const d = parseDate(v, f.type === "datetime");
          if (!d) errs.push({ row: rowNo, field: f.label, message: `"${v}" is not a date (use YYYY-MM-DD or DD/MM/YYYY)` });
          else out[f.key] = new Date(d.getTime() - tzOffsetMin(d) * 60000);
          break;
        }
        case "money": {
          const n = v.replace(/[₹$,\s]/g, "");
          if (!/^\d+(\.\d{1,2})?$/.test(n)) errs.push({ row: rowNo, field: f.label, message: `"${v}" is not a valid amount` });
          else out[f.key] = new Decimal(n).toFixed(2);
          break;
        }
        case "int": { const n = Number(v); if (!Number.isInteger(n) || n < 0) errs.push({ row: rowNo, field: f.label, message: `"${v}" is not a whole number` }); else out[f.key] = n; break; }
        case "bool": out[f.key] = /^(y|yes|true|1)$/i.test(v); break;
        case "status": { const s = v.toUpperCase().replace(/[\s-]/g, "_"); if (!f.options?.includes(s)) errs.push({ row: rowNo, field: f.label, message: `"${v}" must be one of ${f.options?.join(", ")}` }); else out[f.key] = s; break; }
        case "category": { const c = v.toLowerCase(); if (!lk.categories.includes(c)) errs.push({ row: rowNo, field: f.label, message: `Unknown category "${v}"` }); else out[f.key] = c; break; }
        case "service": case "doctor": case "branch": case "channel": {
          const map = lk[({ service: "services", doctor: "doctors", branch: "branches", channel: "channels" } as const)[f.type]];
          const id = map.get(norm(v));
          if (!id) errs.push({ row: rowNo, field: f.label, message: `"${v}" not found — add it in ClinicPulse first or fix the spelling` });
          else out[f.key + "Id"] = id;
          break;
        }
        case "patient": if (!/^[A-Za-z0-9-_]{1,40}$/.test(v)) errs.push({ row: rowNo, field: f.label, message: "Patient code may only contain letters, numbers and dashes (no names)" }); else out.patientCode = v; break;
        default: out[f.key] = v.slice(0, 500);
      }
    }
    if (kind === "transactions" && !errs.length) {
      const g = new Decimal(String(out.gross));
      if (out.discount && new Decimal(String(out.discount)).gt(g)) errs.push({ row: rowNo, field: "Discount", message: "Discount is larger than the charge" });
    }
    if (out.externalRef) {
      const k = String(out.externalRef);
      if (seen.has(k)) { duplicatesInFile++; errs.push({ row: rowNo, field: "Record ID", message: `Duplicate ID "${k}" in this file` }); }
      seen.add(k);
    }
    if (errs.length) errors.push(...errs); else valid.push(out);
  });
  return { valid, errors, duplicatesInFile };
}

export function templateCSV(kind: ImportKind) {
  const k = IMPORT_KINDS[kind];
  const q = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [k.fields.map((f) => q(f.key)).join(","), k.example.map(q).join(",")].join("\n") + "\n";
}
