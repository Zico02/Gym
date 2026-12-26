import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { addDays, addMonths, parseDay, toDay } from "@/lib/dates";
import { db } from "@/lib/db";
import {
  cancelSubscription, confirmPayment, createCustomer, giveReward, renew, setDeactivated,
} from "@/lib/membership";
import type { PlanCode } from "@/generated/prisma/enums";

const prisma = db();
const TODAY = parseDay("2026-03-15")!;
let adminId: string;
let n = 0;

const customer = (planCode: PlanCode, opts: { referrerId?: string; paid?: boolean; start?: Date; phone?: string } = {}) =>
  createCustomer(prisma, {
    name: `Customer ${++n}`, phone: opts.phone ?? `+2126111${String(n).padStart(5, "0")}`, planCode,
    paid: opts.paid ?? true, startDate: opts.start ?? TODAY, referrerId: opts.referrerId,
  }, opts.start ?? TODAY);
const referralOf = (referredId: string) => prisma.referral.findUniqueOrThrow({ where: { referredId } });
const endOf = async (id: string) => toDay((await prisma.customer.findUniqueOrThrow({ where: { id } })).endDate!);
const reward = async (referredId: string, on = TODAY) =>
  giveReward(prisma, { referralId: (await referralOf(referredId)).id, adminId }, on);

beforeEach(async () => {
  await prisma.$executeRaw`TRUNCATE "RewardLog","Referral","JoinRequest","Subscription","Customer","Plan","Admin" CASCADE`;
  await prisma.plan.createMany({
    data: [
      { code: "MONTHLY", months: 1, price: 100 },
      { code: "QUARTERLY", months: 3, price: 250 },
      { code: "YEARLY", months: 12, price: 900 },
    ],
  });
  adminId = (await prisma.admin.create({ data: { email: "t@example.com", name: "T", passwordHash: "x" } })).id;
});
afterAll(() => prisma.$disconnect());

describe("eligibility", () => {
  it.each(["MONTHLY", "QUARTERLY"] as const)("rejects a %s friend", async (plan) => {
    const referrer = await customer("YEARLY");
    const friend = await customer(plan, { referrerId: referrer.id });
    expect((await referralOf(friend.id)).status).toBe("PENDING");
    await expect(reward(friend.id)).rejects.toMatchObject({ code: "YEARLY_REQUIRED" });
    expect(await endOf(referrer.id)).toBe("2027-03-15");
    expect(await prisma.rewardLog.count()).toBe(0);
  });

  it("accepts a yearly friend, adds one calendar month and logs it", async () => {
    const referrer = await customer("YEARLY");
    const friend = await customer("YEARLY", { referrerId: referrer.id });
    expect((await referralOf(friend.id)).status).toBe("ELIGIBLE");
    expect(await endOf(referrer.id)).toBe("2027-03-15"); // nothing is added automatically
    const log = await reward(friend.id);
    expect(await endOf(referrer.id)).toBe("2027-04-15");
    expect((await referralOf(friend.id)).status).toBe("REWARDED");
    expect(log).toMatchObject({ referrerId: referrer.id, newCustomerId: friend.id, adminId });
    expect([toDay(log.oldEndDate), toDay(log.newEndDate)]).toEqual(["2027-03-15", "2027-04-15"]);
  });

  it("keeps an unpaid yearly friend Pending until the payment is confirmed", async () => {
    const referrer = await customer("MONTHLY");
    const friend = await customer("YEARLY", { referrerId: referrer.id, paid: false });
    await expect(reward(friend.id)).rejects.toMatchObject({ code: "YEARLY_REQUIRED" });
    const sub = await prisma.subscription.findFirstOrThrow({ where: { customerId: friend.id } });
    await confirmPayment(prisma, sub.id, TODAY);
    expect((await referralOf(friend.id)).status).toBe("ELIGIBLE");
  });

  it("turns Pending into Eligible when the friend upgrades to yearly", async () => {
    const referrer = await customer("YEARLY");
    const friend = await customer("MONTHLY", { referrerId: referrer.id });
    await renew(prisma, { customerId: friend.id, planCode: "YEARLY", paid: true }, TODAY);
    expect((await referralOf(friend.id)).status).toBe("ELIGIBLE");
    expect(await endOf(friend.id)).toBe("2027-04-15"); // the paid month is kept
    await reward(friend.id);
    expect(await endOf(referrer.id)).toBe("2027-04-15");
  });

  it("returns to Pending when the yearly payment is undone", async () => {
    const referrer = await customer("YEARLY");
    const friend = await customer("YEARLY", { referrerId: referrer.id });
    const sub = await prisma.subscription.findFirstOrThrow({ where: { customerId: friend.id } });
    await cancelSubscription(prisma, sub.id);
    await expect(reward(friend.id)).rejects.toMatchObject({ code: "YEARLY_REQUIRED" });
  });
});

describe("reward", () => {
  it("blocks a duplicate reward", async () => {
    const referrer = await customer("YEARLY");
    const friend = await customer("YEARLY", { referrerId: referrer.id });
    await reward(friend.id);
    await expect(reward(friend.id)).rejects.toMatchObject({ code: "ALREADY_REWARDED" });
    expect(await endOf(referrer.id)).toBe("2027-04-15");
  });

  it("gives one month when Save is clicked several times at once", async () => {
    const referrer = await customer("YEARLY");
    const friend = await customer("YEARLY", { referrerId: referrer.id });
    const results = await Promise.allSettled([1, 2, 3, 4].map(() => reward(friend.id)));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await endOf(referrer.id)).toBe("2027-04-15");
  });

  it("starts today when the referrer has expired", async () => {
    const referrer = await customer("MONTHLY", { start: addMonths(TODAY, -4) });
    expect(await endOf(referrer.id)).toBe("2025-12-15");
    const friend = await customer("YEARLY", { referrerId: referrer.id });
    await reward(friend.id);
    expect(await endOf(referrer.id)).toBe("2026-04-15");
  });

  it("clamps to the end of a short month", async () => {
    const referrer = await customer("YEARLY", { start: parseDay("2026-01-31")! });
    const friend = await customer("YEARLY", { referrerId: referrer.id });
    await reward(friend.id);
    expect(await endOf(referrer.id)).toBe("2027-02-28");
  });

  it("adds up over several yearly friends", async () => {
    const referrer = await customer("YEARLY");
    for (let i = 0; i < 3; i++) await reward((await customer("YEARLY", { referrerId: referrer.id })).id);
    expect(await endOf(referrer.id)).toBe("2027-06-15");
    expect(await prisma.rewardLog.count({ where: { referrerId: referrer.id } })).toBe(3);
  });

  it("refuses to save when the end date shown to the admin is out of date", async () => {
    const referrer = await customer("MONTHLY");
    const friend = await customer("YEARLY", { referrerId: referrer.id });
    const { id } = await referralOf(friend.id);
    await renew(prisma, { customerId: referrer.id, planCode: "MONTHLY", paid: true }, TODAY);
    await expect(giveReward(prisma, { referralId: id, adminId, expectedOldEnd: "2026-04-15" }, TODAY))
      .rejects.toMatchObject({ code: "STALE_END_DATE" });
  });

  it("refuses a deactivated referrer", async () => {
    const referrer = await customer("YEARLY");
    const friend = await customer("YEARLY", { referrerId: referrer.id });
    await setDeactivated(prisma, referrer.id, true);
    await expect(reward(friend.id)).rejects.toMatchObject({ code: "REFERRER_DEACTIVATED" });
  });
});

describe("who can be referred", () => {
  it("rejects self-referral and existing members", async () => {
    const a = await customer("YEARLY", { phone: "+212622222222" });
    const b = await customer("YEARLY");
    await expect(customer("YEARLY", { phone: "+212622222222", referrerId: a.id })).rejects.toMatchObject({ code: "SELF_REFERRAL" });
    await expect(customer("YEARLY", { phone: "+212622222222", referrerId: b.id })).rejects.toMatchObject({ code: "DUPLICATE_PHONE" });
    expect(await prisma.referral.count()).toBe(0);
  });

  it("rejects a referrer who has never paid", async () => {
    const referrer = await customer("YEARLY", { paid: false });
    await expect(customer("YEARLY", { referrerId: referrer.id })).rejects.toMatchObject({ code: "REFERRER_NOT_MEMBER" });
  });
});

// The same rules again, bypassing the application code completely.
describe("database guards", () => {
  const log = (r: { id: string; referrerId: string; referredId: string }, end = "2027-03-15") => ({
    referralId: r.id, referrerId: r.referrerId, newCustomerId: r.referredId, adminId,
    oldEndDate: parseDay(end)!, effectiveFrom: parseDay(end)!, newEndDate: addMonths(parseDay(end)!, 1),
  });

  it("refuses a reward or an Eligible status without a yearly plan", async () => {
    const referrer = await customer("YEARLY");
    const r = await referralOf((await customer("MONTHLY", { referrerId: referrer.id })).id);
    await expect(prisma.rewardLog.create({ data: log(r) })).rejects.toThrow(/REWARD_NOT_ELIGIBLE/);
    await expect(prisma.referral.update({ where: { id: r.id }, data: { status: "ELIGIBLE" } })).rejects.toThrow(/REFERRAL_NOT_ELIGIBLE/);
    await expect(prisma.referral.update({ where: { id: r.id }, data: { status: "REWARDED" } })).rejects.toThrow(/REWARD_NOT_LOGGED/);
  });

  it("refuses a wrong length, a second reward, and edits to the history", async () => {
    const referrer = await customer("YEARLY");
    const friend = await customer("YEARLY", { referrerId: referrer.id });
    const r = await referralOf(friend.id);
    await expect(prisma.rewardLog.create({ data: { ...log(r), newEndDate: addDays(parseDay("2027-03-15")!, 60) } })).rejects.toThrow(/reward_is_one_month/);
    await reward(friend.id);
    await expect(prisma.rewardLog.create({ data: log(r, "2027-04-15") })).rejects.toThrow();
    await expect(prisma.rewardLog.deleteMany()).rejects.toThrow(/APPEND_ONLY/);
    await expect(prisma.referral.update({ where: { id: r.id }, data: { status: "ELIGIBLE" } })).rejects.toThrow(/ALREADY_REWARDED/);
  });

  it("refuses a second referrer, a self-referral and an existing member", async () => {
    const a = await customer("YEARLY");
    const b = await customer("YEARLY");
    const friend = await customer("YEARLY", { referrerId: a.id });
    await expect(prisma.referral.create({ data: { referrerId: b.id, referredId: friend.id } })).rejects.toThrow();
    await expect(prisma.referral.create({ data: { referrerId: a.id, referredId: b.id } })).rejects.toThrow(/EXISTING_MEMBER/);
    const plan = await prisma.plan.findUniqueOrThrow({ where: { code: "YEARLY" } });
    const fresh = await prisma.customer.create({ data: { name: "X", phone: "+212633333333", planId: plan.id } });
    await expect(prisma.referral.create({ data: { referrerId: fresh.id, referredId: fresh.id } })).rejects.toThrow();
  });
});
