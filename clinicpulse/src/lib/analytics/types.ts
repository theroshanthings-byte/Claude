import type Decimal from "decimal.js";

export type Money = Decimal | string | number;

export type ApptRow = {
  id: string;
  scheduledAt: Date;
  status: "BOOKED" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  wasConfirmed: boolean;
  durationMin: number;
  isNewPatient: boolean;
  doctorId: string | null;
  branchId: string | null;
  serviceId: string | null;
  patientId: string | null;
  serviceAccepted: boolean | null;
};

export type TxnRow = {
  id: string;
  date: Date;
  gross: Money;
  discount: Money;
  tax: Money;
  refund: Money;
  paid: Money;
  serviceId: string | null;
  doctorId: string | null;
  branchId: string | null;
  channelId: string | null;
  patientId: string | null;
  isNewPatient: boolean;
};

export type EnquiryRow = {
  id: string;
  receivedAt: Date;
  contactedAt: Date | null;
  bookedAt: Date | null;
  status: "NEW" | "CONTACTED" | "BOOKED" | "LOST";
  channelId: string | null;
  branchId: string | null;
  lostReason: string | null;
};

export type ExpenseRow = {
  id: string;
  date: Date;
  amount: Money;
  paidAmount: Money;
  category: string;
  isFixed: boolean;
  isRecurring: boolean;
  branchId: string | null;
};

export type SpendRow = { channelId: string; campaign: string; periodStart: Date; periodEnd: Date; amount: Money };

/** Weekly schedule: weekday (0=Sun) -> list of [startMinute, endMinute] */
export type WeeklySchedule = Record<string, [number, number][]>;

export type DoctorRow = { id: string; name: string; branchId: string | null; schedule: WeeklySchedule };

export type Named = { id: string; name: string };

export type ServiceRow = { id: string; name: string; category: string; price: Money; directCost: Money | null; followUpDays: number | null };

/** A metric value that may be unavailable. Never show a number when status !== "ok". */
export type Metric = { value: number | null; status: "ok" | "insufficient"; note?: string };

export const metric = (value: number | null, note?: string): Metric =>
  value === null || Number.isNaN(value) ? { value: null, status: "insufficient", note } : { value, status: "ok", note };
