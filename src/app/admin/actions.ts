"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { endSession, requireAdmin, startSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { memberStatus, formatDay, type MemberStatus } from "@/lib/dates";
import { RuleError } from "@/lib/errors";
import * as membership from "@/lib/membership";
import { hashPassword, verifyPassword } from "@/lib/password";
import { allow, clientIp } from "@/lib/rate-limit";
import { parseForm, type FormState } from "@/lib/validation";

// Every action is a public endpoint: each one checks the session, then the input, then the rules.

let decoy: Promise<string> | undefined;

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const { data, fields } = parseForm("login", form);
  if (fields) return { fields };
  const ip = await clientIp();
  const allowed = (await allow(`login:${ip}:${data.email}`, 5, 15)) && (await allow(`login:${data.email}`, 50, 15));
  if (!allowed) return { error: "Too many attempts. Wait 15 minutes and try again." };

  const admin = await db().admin.findUnique({ where: { email: data.email } });
  // Unknown emails take the same time as wrong passwords, so accounts cannot be guessed.
  const valid = await verifyPassword(data.password, admin?.passwordHash ?? (await (decoy ??= hashPassword("decoy"))));
  if (!admin || !valid) return { error: "Wrong email or password." };
  await startSession(admin.id);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

async function run(work: () => Promise<unknown>, message: string): Promise<FormState> {
  try {
    await work();
  } catch (e) {
    if (e instanceof RuleError) {
      revalidatePath("/admin", "layout");
      return { error: e.message };
    }
    console.error(e);
    return { error: "Something went wrong and nothing was saved. Try again." };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message };
}

export async function createCustomer(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fields } = parseForm("createCustomer", form);
  if (fields) return { fields };
  let id = "";
  const state = await run(async () => {
    id = (await membership.createCustomer(db(), { ...data, planCode: data.plan })).id;
  }, "");
  if (!state?.ok) return state;
  redirect(`/admin/customers/${id}`);
}

export async function updateCustomer(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fields } = parseForm("updateCustomer", form);
  if (fields) return { fields };
  const { id, ...values } = data;
  return run(() => membership.updateCustomer(db(), id, values), "Changes saved.");
}

export async function renewCustomer(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fields } = parseForm("renew", form);
  if (fields) return { fields };
  return run(
    () => membership.renew(db(), { customerId: data.customerId, planCode: data.plan, paid: data.paid }),
    data.paid ? "Subscription renewed." : "Subscription added. Confirm it once it is paid.",
  );
}

export async function confirmPayment(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fields } = parseForm("byId", form);
  if (fields) return { fields };
  return run(() => membership.confirmPayment(db(), data.id), "Payment confirmed.");
}

export async function cancelSubscription(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fields } = parseForm("byId", form);
  if (fields) return { fields };
  return run(() => membership.cancelSubscription(db(), data.id), "Subscription cancelled.");
}

export async function deactivateCustomer(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fields } = parseForm("byId", form);
  if (fields) return { fields };
  return run(() => membership.setDeactivated(db(), data.id, true), "Customer deactivated.");
}

export async function reactivateCustomer(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fields } = parseForm("byId", form);
  if (fields) return { fields };
  return run(() => membership.setDeactivated(db(), data.id, false), "Customer reactivated.");
}

export async function addFreeMonth(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { data, fields } = parseForm("reward", form);
  if (fields) return { fields };
  return run(() => membership.giveReward(db(), { ...data, adminId: admin.id }), "1 free month added.");
}

export async function rejectRequest(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fields } = parseForm("byId", form);
  if (fields) return { fields };
  return run(async () => {
    const { count } = await db().joinRequest.updateMany({
      where: { id: data.id, status: "PENDING" }, data: { status: "REJECTED", handledAt: new Date() },
    });
    if (!count) throw new RuleError("NOT_PENDING");
  }, "Request closed.");
}

export async function markRead(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fields } = parseForm("byId", form);
  if (fields) return { fields };
  return run(() => db().contactMessage.update({ where: { id: data.id }, data: { readAt: new Date() } }), "Marked as read.");
}

export async function updatePrice(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, fields } = parseForm("price", form);
  if (fields) return { fields };
  const state = await run(() => db().plan.update({ where: { id: data.id }, data: { price: data.price } }), "Price saved.");
  revalidatePath("/[lang]", "layout");
  return state;
}

export type MemberMatch = { id: string; name: string; phone: string; status: MemberStatus; endDate: string };

/** Finds possible referrers: customers with at least one paid subscription. */
export async function searchMembers(query: unknown): Promise<MemberMatch[]> {
  await requireAdmin();
  const q = typeof query === "string" ? query.trim().slice(0, 80) : "";
  if (q.length < 2) return [];
  const digits = q.replace(/\D/g, "").replace(/^0+/, "");
  const rows = await db().customer.findMany({
    where: {
      subscriptions: { some: { status: "CONFIRMED" } },
      OR: [{ name: { contains: q, mode: "insensitive" } }, ...(digits.length >= 3 ? [{ phone: { contains: digits } }] : [])],
    },
    orderBy: { name: "asc" }, take: 6,
  });
  return rows.map((c) => ({ id: c.id, name: c.name, phone: c.phone, status: memberStatus(c), endDate: formatDay(c.endDate) }));
}
