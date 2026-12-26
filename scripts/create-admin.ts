import "dotenv/config";
import { pathToFileURL } from "node:url";
import { db } from "../src/lib/db";
import { hashPassword } from "../src/lib/password";

/** Creates the admin from ADMIN_* variables, or resets the password if the email exists. */
export async function upsertAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email) throw new Error("Set ADMIN_EMAIL in .env");
  if (password.length < 12) throw new Error("Set ADMIN_PASSWORD in .env (12 characters or more)");
  const passwordHash = await hashPassword(password);
  const admin = await db().admin.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash, name: process.env.ADMIN_NAME || "Admin" },
  });
  await db().adminSession.deleteMany({ where: { adminId: admin.id } });
  return admin;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const admin = await upsertAdmin();
  console.log(`Admin ready: ${admin.email}`);
  await db().$disconnect();
}
