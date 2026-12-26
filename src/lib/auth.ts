import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

export const SESSION_COOKIE = "gym_admin";
const HOURS = 12;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function startSession(adminId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + HOURS * 3_600_000);
  await db().adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db().adminSession.create({ data: { tokenHash: hash(token), adminId, expiresAt } });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: expiresAt,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db().adminSession.deleteMany({ where: { tokenHash: hash(token) } });
  jar.delete(SESSION_COOKIE);
}

export const currentAdmin = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db().adminSession.findUnique({ where: { tokenHash: hash(token) }, include: { admin: true } });
  if (!session || session.expiresAt < new Date()) return null;
  return { id: session.admin.id, name: session.admin.name, email: session.admin.email };
});

/** Called by every admin page and every admin action: the layout alone does not protect them. */
export async function requireAdmin() {
  return (await currentAdmin()) ?? redirect("/admin/login");
}
