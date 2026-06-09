import type { AttendanceRecord } from "./attendance";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type ValidationResult =
  | { ok: true; value: AttendanceRecord }
  | { ok: false; error: string };

/** Validate + normalize a check-in submission. Pure — unit-tested. */
export function validateSubmission(input: {
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  date?: unknown;
}): ValidationResult {
  const firstName = str(input.firstName);
  const lastName = str(input.lastName);
  const email = str(input.email);
  const date = str(input.date);

  if (!firstName) return fail("Please enter your first name.");
  if (!lastName) return fail("Please enter your last name.");
  if (!EMAIL_RE.test(email)) return fail("Please enter a valid email.");
  if (!DATE_RE.test(date) || Number.isNaN(Date.parse(date))) return fail("Please pick a valid date.");

  return { ok: true, value: { firstName, lastName, email, date } };
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function fail(error: string): ValidationResult {
  return { ok: false, error };
}
