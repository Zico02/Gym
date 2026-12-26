import { describe, expect, it } from "vitest";
import { memberStatus, parseDay, remaining, today } from "@/lib/dates";
import { hashPassword, verifyPassword } from "@/lib/password";
import { normalizePhone } from "@/lib/phone";

const d = (s: string) => parseDay(s)!;

describe("dates", () => {
  it("derives months remaining from the end date", () => {
    expect(remaining(d("2026-06-20"), d("2026-03-15"))).toEqual({ months: 3, days: 5 });
    expect(remaining(d("2026-03-01"), d("2026-03-15"))).toEqual({ months: 0, days: 0 });
    expect(remaining(null, d("2026-03-15"))).toEqual({ months: 0, days: 0 });
  });
  it("derives the status", () => {
    const at = (end: string) => memberStatus({ endDate: d(end), deactivatedAt: null }, d("2026-03-15"));
    expect([at("2026-03-14"), at("2026-03-15"), at("2026-03-22"), at("2026-03-23")]).toEqual(["EXPIRED", "EXPIRING", "EXPIRING", "ACTIVE"]);
  });
  it("rejects impossible dates", () => expect(parseDay("2026-02-30")).toBeNull());
  it("returns a plain calendar day", () => expect(today().getUTCHours()).toBe(0));
});

describe("phone", () => {
  it.each([
    ["06 12 34 56 78", "+212612345678"], ["+212 612-345678", "+212612345678"], ["00212612345678", "+212612345678"],
    ["+2120612345678", "+212612345678"], ["+33 6 12 34 56 78", "+33612345678"], ["12345", null], ["hello", null], ["+21261234", null],
  ])("%s → %s", (input, expected) => expect(normalizePhone(input)).toBe(expected));
});

it("hashes and verifies passwords", async () => {
  const hash = await hashPassword("a long passphrase");
  expect(hash).not.toContain("passphrase");
  expect(await verifyPassword("a long passphrase", hash)).toBe(true);
  expect(await verifyPassword("wrong", hash)).toBe(false);
});
