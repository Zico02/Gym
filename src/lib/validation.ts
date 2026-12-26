import { z } from "zod";
import { parseDay } from "./dates";
import { normalizePhone } from "./phone";

// Shared by the browser and the server. Messages are keys, translated by the form.
const text = (key: string, min: number, max: number) => z.string({ error: key }).trim().min(min, key).max(max, key);
const optional = (max: number) => z.string().trim().max(max, "tooLong").optional().transform((v) => v || null);
const phone = z.string({ error: "phone" }).transform((value, ctx) => {
  const normal = normalizePhone(value);
  if (!normal) ctx.addIssue({ code: "custom", message: "phone" });
  return normal ?? z.NEVER;
});
const plan = z.enum(["MONTHLY", "QUARTERLY", "YEARLY"], { error: "plan" });
const checkbox = z.string().optional().transform((v) => v === "on");
const id = z.string({ error: "required" }).min(1, "required").max(64, "required");
const optionalId = z.string().max(64).optional().transform((v) => v || null);

export const schemas = {
  login: z.object({
    email: z.string({ error: "email" }).trim().toLowerCase().pipe(z.email("email")),
    password: z.string({ error: "password" }).min(1, "password").max(200, "password"),
  }),
  join: z.object({ name: text("name", 2, 80), phone, plan, referredBy: optional(120), website: z.string().optional() }),
  contact: z.object({ name: text("name", 2, 80), phone, message: text("message", 5, 2000), website: z.string().optional() }),
  createCustomer: z.object({
    name: text("name", 2, 80), phone, plan, paid: checkbox, notes: optional(1000),
    startDate: z.string({ error: "date" }).transform((value, ctx) => {
      const day = parseDay(value);
      if (!day || day.getUTCFullYear() < 2000 || day.getUTCFullYear() > 2100) {
        ctx.addIssue({ code: "custom", message: "date" });
        return z.NEVER;
      }
      return day;
    }),
    referrerId: optionalId, joinRequestId: optionalId,
  }),
  updateCustomer: z.object({ id, name: text("name", 2, 80), phone, notes: optional(1000) }),
  renew: z.object({ customerId: id, plan, paid: checkbox }),
  byId: z.object({ id }),
  reward: z.object({ referralId: id, expectedOldEnd: z.string({ error: "date" }).refine((v) => !!parseDay(v), "date") }),
  price: z.object({ id, price: z.coerce.number({ error: "price" }).int("price").min(1, "price").max(1_000_000, "price") }),
};

export type SchemaName = keyof typeof schemas;

export type FormState = { ok?: true; message?: string; error?: string; fields?: Record<string, string> } | null;

export function parseForm<K extends SchemaName>(name: K, data: FormData) {
  const result = schemas[name].safeParse(Object.fromEntries(data));
  if (result.success) return { data: result.data as z.output<(typeof schemas)[K]>, fields: null };
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) fields[String(issue.path[0])] ??= issue.message;
  return { data: null, fields };
}
