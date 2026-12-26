import { headers } from "next/headers";
import { db } from "./db";

/** Counts one hit. Returns false once `max` hits were made within the window. Shared by all servers. */
export async function allow(key: string, max: number, windowMinutes: number) {
  const resetAt = new Date(Date.now() + windowMinutes * 60_000);
  const [row] = await db().$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" < now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" < now() THEN ${resetAt} ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  if (Math.random() < 0.01) await db().rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
  return row.count <= max;
}

/** The hosting proxy must set x-forwarded-for (Vercel, Railway, Render and nginx do). */
export async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}
