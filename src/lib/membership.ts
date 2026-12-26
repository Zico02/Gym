import type { PlanCode } from "@/generated/prisma/enums";
import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import type { Tx } from "./db";
import { addMonths, laterOf, today, toDay } from "./dates";
import { RuleError } from "./errors";

// Every write to memberships and referrals goes through this file. Each function is one
// transaction and locks the customer row, so double clicks and two admins cannot collide.
// `on` is the gym's current day; only the seed and the tests pass it.

async function lockCustomer(tx: Tx, id: string) {
  // NO KEY UPDATE still lets other rows reference this customer, which avoids deadlocks.
  await tx.$queryRaw`SELECT 1 FROM "Customer" WHERE "id" = ${id} FOR NO KEY UPDATE`;
  const customer = await tx.customer.findUnique({ where: { id } });
  if (!customer) throw new RuleError("NOT_FOUND");
  return customer;
}

const confirmedYearly = (tx: Tx, customerId: string) =>
  tx.subscription.count({ where: { customerId, status: "CONFIRMED", plan: { code: "YEARLY" } } });

/** Keeps an un-rewarded referral in step with the new customer's paid subscriptions. */
async function syncReferral(tx: Tx, referredId: string) {
  const status = (await confirmedYearly(tx, referredId)) > 0 ? "ELIGIBLE" : "PENDING";
  await tx.referral.updateMany({ where: { referredId, status: { not: "REWARDED" } }, data: { status } });
}

async function confirm(tx: Tx, subscriptionId: string, on: Date) {
  const sub = await tx.subscription.findUnique({ where: { id: subscriptionId }, include: { plan: true } });
  if (!sub) throw new RuleError("NOT_FOUND");
  const customer = await lockCustomer(tx, sub.customerId);

  // Time already paid for is never lost: a running membership is extended from its end date.
  const start = customer.endDate && customer.endDate >= on ? customer.endDate : (sub.requestedStart ?? on);
  const end = addMonths(start, sub.plan.months);

  const { count } = await tx.subscription.updateMany({
    where: { id: sub.id, status: "PENDING" },
    data: {
      status: "CONFIRMED", confirmedAt: new Date(), startDate: start, endDate: end,
      previousStart: customer.startDate, previousEnd: customer.endDate, previousPlanId: customer.planId,
    },
  });
  if (!count) throw new RuleError("NOT_PENDING");
  await tx.customer.update({
    where: { id: customer.id },
    data: { startDate: customer.startDate ?? start, endDate: end, planId: sub.planId },
  });
  await syncReferral(tx, customer.id);
}

export type NewCustomer = {
  name: string;
  phone: string; // already normalised
  planCode: PlanCode;
  paid: boolean;
  startDate?: Date | null;
  notes?: string | null;
  referrerId?: string | null;
  joinRequestId?: string | null;
};

export async function createCustomer(db: PrismaClient, input: NewCustomer, on = today()) {
  try {
    return await db.$transaction(async (tx) => {
      const plan = await tx.plan.findUniqueOrThrow({ where: { code: input.planCode } });

      if (input.referrerId) {
        const referrer = await tx.customer.findUnique({
          where: { id: input.referrerId },
          include: { _count: { select: { subscriptions: { where: { status: "CONFIRMED" } } } } },
        });
        if (!referrer) throw new RuleError("NOT_FOUND");
        if (referrer.phone === input.phone) throw new RuleError("SELF_REFERRAL");
        if (!referrer._count.subscriptions) throw new RuleError("REFERRER_NOT_MEMBER");
      }
      // An existing member can never re-enter as a "new" customer.
      if (await tx.customer.findUnique({ where: { phone: input.phone } })) throw new RuleError("DUPLICATE_PHONE");

      const customer = await tx.customer.create({
        data: { name: input.name, phone: input.phone, notes: input.notes || null, planId: plan.id },
      });
      if (input.referrerId) {
        await tx.referral.create({ data: { referrerId: input.referrerId, referredId: customer.id } });
      }
      const sub = await tx.subscription.create({
        data: { customerId: customer.id, planId: plan.id, amount: plan.price, requestedStart: input.startDate },
      });
      if (input.paid) await confirm(tx, sub.id, on);

      if (input.joinRequestId) {
        const { count } = await tx.joinRequest.updateMany({
          where: { id: input.joinRequestId, status: "PENDING" },
          data: { status: "APPROVED", handledAt: new Date(), customerId: customer.id },
        });
        if (!count) throw new RuleError("NOT_PENDING");
      }
      return customer;
    });
  } catch (e) {
    throw duplicatePhone(e);
  }
}

function duplicatePhone(e: unknown) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002" ? new RuleError("DUPLICATE_PHONE") : e;
}

export async function updateCustomer(
  db: PrismaClient, id: string, data: { name: string; phone: string; notes: string | null },
) {
  try {
    return await db.customer.update({ where: { id }, data });
  } catch (e) {
    throw duplicatePhone(e);
  }
}

/** Renewal, or a change of plan: the new period starts when the current one ends. */
export async function renew(
  db: PrismaClient, input: { customerId: string; planCode: PlanCode; paid: boolean }, on = today(),
) {
  await db.$transaction(async (tx) => {
    const customer = await lockCustomer(tx, input.customerId);
    if (customer.deactivatedAt) throw new RuleError("CUSTOMER_DEACTIVATED");
    if (await tx.subscription.count({ where: { customerId: customer.id, status: "PENDING" } })) {
      throw new RuleError("HAS_UNPAID");
    }
    const plan = await tx.plan.findUniqueOrThrow({ where: { code: input.planCode } });
    const sub = await tx.subscription.create({
      data: { customerId: customer.id, planId: plan.id, amount: plan.price },
    });
    if (input.paid) await confirm(tx, sub.id, on);
  });
}

export const confirmPayment = (db: PrismaClient, subscriptionId: string, on = today()) =>
  db.$transaction((tx) => confirm(tx, subscriptionId, on));

/** Cancels an unpaid subscription, or undoes the latest payment if it was confirmed by mistake. */
export async function cancelSubscription(db: PrismaClient, subscriptionId: string) {
  await db.$transaction(async (tx) => {
    const found = await tx.subscription.findUnique({ where: { id: subscriptionId } });
    if (!found) throw new RuleError("NOT_FOUND");
    const customer = await lockCustomer(tx, found.customerId);
    const sub = await tx.subscription.findUniqueOrThrow({ where: { id: subscriptionId } });
    if (sub.status === "CANCELLED") throw new RuleError("NOT_PENDING");

    if (sub.status === "CONFIRMED") {
      const latest = await tx.subscription.findFirst({
        where: { customerId: customer.id, status: "CONFIRMED" }, orderBy: { confirmedAt: "desc" },
      });
      if (latest?.id !== sub.id || customer.endDate?.getTime() !== sub.endDate?.getTime()) {
        throw new RuleError("CANNOT_UNDO");
      }
      await tx.customer.update({
        where: { id: customer.id },
        data: { startDate: sub.previousStart, endDate: sub.previousEnd, planId: sub.previousPlanId ?? customer.planId },
      });
    }
    await tx.subscription.update({ where: { id: sub.id }, data: { status: "CANCELLED", cancelledAt: new Date() } });
    await syncReferral(tx, customer.id);
  });
}

export async function setDeactivated(db: PrismaClient, id: string, deactivated: boolean) {
  await db.customer.update({ where: { id }, data: { deactivatedAt: deactivated ? new Date() : null } });
}

// ───────────────────────── Referral reward ─────────────────────────

/** One free calendar month, from the end date or from today if the membership has expired. */
export function rewardDates(oldEnd: Date, on = today()) {
  const effectiveFrom = laterOf(oldEnd, on);
  return { effectiveFrom, newEnd: addMonths(effectiveFrom, 1) };
}

/**
 * Adds the free month. The checks here give clear messages; the triggers and unique
 * constraints in migration 0002_guards refuse the same cases independently.
 */
export async function giveReward(
  db: PrismaClient,
  input: { referralId: string; adminId: string; /** The end date the admin was shown. */ expectedOldEnd?: string },
  on = today(),
) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "Referral" WHERE "id" = ${input.referralId} FOR UPDATE`;
    const referral = await tx.referral.findUnique({ where: { id: input.referralId } });
    if (!referral) throw new RuleError("NOT_FOUND");
    if (referral.status === "REWARDED") throw new RuleError("ALREADY_REWARDED");
    if (referral.status !== "ELIGIBLE" || !(await confirmedYearly(tx, referral.referredId))) {
      throw new RuleError("YEARLY_REQUIRED");
    }
    const referrer = await lockCustomer(tx, referral.referrerId);
    if (referrer.deactivatedAt) throw new RuleError("REFERRER_DEACTIVATED");
    if (!referrer.endDate) throw new RuleError("REFERRER_NOT_MEMBER");
    if (input.expectedOldEnd && input.expectedOldEnd !== toDay(referrer.endDate)) throw new RuleError("STALE_END_DATE");

    const { effectiveFrom, newEnd } = rewardDates(referrer.endDate, on);
    const log = await tx.rewardLog.create({
      data: {
        referralId: referral.id, referrerId: referrer.id, newCustomerId: referral.referredId,
        oldEndDate: referrer.endDate, effectiveFrom, newEndDate: newEnd, adminId: input.adminId,
        createdAt: toDay(on) === toDay(today()) ? new Date() : on,
      },
    });
    await tx.customer.update({ where: { id: referrer.id }, data: { endDate: newEnd } });
    await tx.referral.update({ where: { id: referral.id }, data: { status: "REWARDED" } });
    return log;
  });
}
