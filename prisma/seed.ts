import "dotenv/config";
import { upsertAdmin } from "../scripts/create-admin";
import type { PlanCode } from "../src/generated/prisma/enums";
import { addDays, addMonths, today } from "../src/lib/dates";
import { db } from "../src/lib/db";
import { confirmPayment, createCustomer, giveReward, renew, setDeactivated } from "../src/lib/membership";

// npm run db:seed                 plans, admin and demo customers (skipped if customers exist)
// npm run db:seed -- --no-demo    plans and admin only: use this in production
// npm run db:seed -- --reset      wipe a LOCAL database first
const args = process.argv.slice(2);
const prisma = db();

if (args.includes("--reset")) {
  const { hostname } = new URL(process.env.DATABASE_URL!);
  if (!["localhost", "127.0.0.1"].includes(hostname)) throw new Error("--reset only works on a local database");
  await prisma.$executeRaw`TRUNCATE "RewardLog","Referral","JoinRequest","Subscription","Customer","ContactMessage","RateLimit" CASCADE`;
}

// PLACEHOLDER PRICES. Change them in Admin > Plans; re-running the seed never overwrites them.
const plans: [PlanCode, number, number][] = [["MONTHLY", 1, 250], ["QUARTERLY", 3, 650], ["YEARLY", 12, 2200]];
for (const [code, months, price] of plans) {
  await prisma.plan.upsert({ where: { code }, update: {}, create: { code, months, price } });
}
const admin = await upsertAdmin();

if (args.includes("--no-demo")) console.log("Plans and admin ready.");
else if (await prisma.customer.count()) console.log("Customers already exist: demo data skipped.");
else await demo();
await prisma.$disconnect();

async function demo() {
  const now = today();
  let n = 0;
  /** A paid customer whose period started on `start`. */
  const add = (name: string, planCode: PlanCode, start: Date, extra: { referrerId?: string; paid?: boolean } = {}) =>
    createCustomer(prisma, {
      name, planCode, startDate: start, paid: extra.paid ?? true, referrerId: extra.referrerId,
      phone: `+2126000000${String(++n).padStart(2, "0")}`,
    }, start);
  const reward = async (referredId: string, on: Date) => {
    const referral = await prisma.referral.findUniqueOrThrow({ where: { referredId } });
    const log = await giveReward(prisma, { referralId: referral.id, adminId: admin.id }, on);
    return log;
  };
  const ago = (months: number, days = 0) => addDays(addMonths(now, -months), -days);

  // Youssef: two months already rewarded, a third one eligible.
  const youssef = await add("Youssef Demo", "YEARLY", ago(8));
  const salma = await add("Salma Demo", "YEARLY", ago(5), { referrerId: youssef.id });
  await reward(salma.id, ago(5));
  const mehdi = await add("Mehdi Demo", "YEARLY", ago(3), { referrerId: youssef.id });
  await reward(mehdi.id, ago(3));
  await add("Imane Demo", "YEARLY", ago(0, 4), { referrerId: youssef.id }); // Eligible

  // Karim: his friend is on a monthly plan, so the referral stays Pending.
  const karim = await add("Karim Demo", "QUARTERLY", ago(2));
  await add("Nadia Demo", "MONTHLY", ago(0, 6), { referrerId: karim.id }); // Pending

  // Hajar: expired, with an eligible referral. Her free month would start today.
  const hajar = await add("Hajar Demo", "MONTHLY", ago(2, 10));
  await add("Omar Demo", "YEARLY", ago(1, 20), { referrerId: hajar.id }); // Eligible

  // Rachid: friend started monthly, then upgraded to yearly. Pending became Eligible.
  const rachid = await add("Rachid Demo", "YEARLY", ago(6));
  const sara = await add("Sara Demo", "MONTHLY", ago(1, 5), { referrerId: rachid.id });
  await renew(prisma, { customerId: sara.id, planCode: "YEARLY", paid: true }, now);

  // Anas: friend chose yearly but has not paid yet. Still Pending.
  const anas = await add("Anas Demo", "QUARTERLY", addDays(addMonths(now, -3), 3)); // expiring in about 3 days
  await add("Zineb Demo", "YEARLY", now, { referrerId: anas.id, paid: false });

  await add("Hamza Demo", "MONTHLY", addDays(addMonths(now, -1), 6)); // expiring soon
  await add("Leila Demo", "QUARTERLY", ago(4)); // expired
  const amine = await add("Amine Demo", "MONTHLY", ago(3));
  await setDeactivated(prisma, amine.id, true);
  const khadija = await add("Khadija Demo", "MONTHLY", ago(1, 0), { paid: false });
  const pending = await prisma.subscription.findFirstOrThrow({ where: { customerId: khadija.id } });
  await confirmPayment(prisma, pending.id, ago(1, 0));
  await renew(prisma, { customerId: khadija.id, planCode: "MONTHLY", paid: true }, now);

  // Demo payments happened on the day each period started.
  await prisma.$executeRaw`UPDATE "Subscription" SET "createdAt" = "startDate", "confirmedAt" = "startDate" WHERE "startDate" IS NOT NULL AND "startDate" < now()`;

  const byCode = Object.fromEntries((await prisma.plan.findMany()).map((p) => [p.code, p.id]));
  await prisma.joinRequest.createMany({
    data: [
      { name: "Bilal Demo", phone: "+212600000091", planId: byCode.YEARLY, referredBy: "Youssef Demo" },
      { name: "Meryem Demo", phone: "+212600000092", planId: byCode.MONTHLY },
    ],
  });
  await prisma.contactMessage.create({
    data: { name: "Demo visitor", phone: "+212600000093", message: "Hello, is there parking near the gym?" },
  });
  console.log(`Demo data ready: ${await prisma.customer.count()} customers.`);
}
