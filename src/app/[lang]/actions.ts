"use server";

import { db } from "@/lib/db";
import { allow, clientIp } from "@/lib/rate-limit";
import { parseForm, type FormState } from "@/lib/validation";

async function submit(kind: string, phone: string, trap: string | undefined, save: () => Promise<unknown>): Promise<FormState> {
  if (trap) return { ok: true }; // a bot filled the hidden field: accept politely, store nothing
  try {
    const ok = (await allow(`${kind}:${await clientIp()}`, 8, 10)) && (await allow(`${kind}:${phone}`, 3, 60));
    if (!ok) return { error: "limited" };
    await save();
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { error: "server" };
  }
}

export async function sendJoinRequest(_: FormState, form: FormData): Promise<FormState> {
  const { data, fields } = parseForm("join", form);
  if (fields) return { fields };
  const { name, phone, plan, referredBy, website } = data;
  return submit("join", phone, website, () => db().joinRequest.create({ data: { name, phone, referredBy, plan: { connect: { code: plan } } } }));
}

export async function sendMessage(_: FormState, form: FormData): Promise<FormState> {
  const { data, fields } = parseForm("contact", form);
  if (fields) return { fields };
  const { name, phone, message, website } = data;
  return submit("contact", phone, website, () => db().contactMessage.create({ data: { name, phone, message } }));
}
