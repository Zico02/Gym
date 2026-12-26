// Membership dates are calendar days, held as UTC midnight (matching PostgreSQL DATE).
export const GYM_TIME_ZONE = "Africa/Casablanca";
export const EXPIRING_WITHIN_DAYS = 7;
const DAY = 86_400_000;

/** Today's calendar day at the gym, wherever the server runs. */
export function today(now = new Date()): Date {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: GYM_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  return parseDay(day)!;
}

/** Strict YYYY-MM-DD. Returns null for anything else, including 2026-02-30. */
export function parseDay(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && toDay(date) === value ? date : null;
}

export const toDay = (date: Date) => date.toISOString().slice(0, 10);
export const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY);
export const laterOf = (a: Date, b: Date) => (a >= b ? a : b);

/** Calendar months, clamped to the last day: 31 Jan + 1 month = 28/29 Feb (same as PostgreSQL). */
export function addMonths(date: Date, months: number): Date {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay)));
}

/** Whole calendar months left, plus the leftover days. */
export function remaining(end: Date | null, from = today()): { months: number; days: number } {
  if (!end || end <= from) return { months: 0, days: 0 };
  let months = 0;
  while (addMonths(from, months + 1) <= end) months++;
  return { months, days: Math.round((end.getTime() - addMonths(from, months).getTime()) / DAY) };
}

export type MemberStatus = "ACTIVE" | "EXPIRING" | "EXPIRED" | "UNPAID" | "DEACTIVATED";

export function memberStatus(
  c: { endDate: Date | null; deactivatedAt: Date | null }, from = today(),
): MemberStatus {
  if (c.deactivatedAt) return "DEACTIVATED";
  if (!c.endDate) return "UNPAID";
  if (c.endDate < from) return "EXPIRED";
  return c.endDate <= addDays(from, EXPIRING_WITHIN_DAYS) ? "EXPIRING" : "ACTIVE";
}

export const formatDay = (date: Date | null) =>
  date
    ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(date)
    : "—";
