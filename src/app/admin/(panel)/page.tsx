import Link from "next/link";
import { Empty, PageHead, Remaining, Section, Table } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { addDays, addMonths, EXPIRING_WITHIN_DAYS, formatDay, today } from "@/lib/dates";
import { db } from "@/lib/db";
import { planLabel } from "@/lib/labels";

export default async function Overview() {
  await requireAdmin();
  const now = today();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const active = { deactivatedAt: null };
  const soon = { ...active, endDate: { gte: now, lte: addDays(now, EXPIRING_WITHIN_DAYS) } };
  const count = db().customer.count;
  const [members, expiring, expired, fresh, freeMonths, list] = await Promise.all([
    count({ where: { ...active, endDate: { gte: now } } }),
    count({ where: soon }),
    count({ where: { ...active, endDate: { lt: now } } }),
    count({ where: { ...active, startDate: { gte: monthStart, lt: addMonths(monthStart, 1) } } }),
    db().rewardLog.count(),
    db().customer.findMany({ where: soon, orderBy: { endDate: "asc" }, take: 10, include: { plan: true } }),
  ]);
  const tiles: [string, number, string][] = [
    ["Active members", members, "/admin/customers"],
    ["Expiring within 7 days", expiring, "/admin/customers?status=EXPIRING"],
    ["Expired", expired, "/admin/customers?status=EXPIRED"],
    ["New this month", fresh, "/admin/customers?sort=desc"],
    ["Free months given", freeMonths, "/admin/referrals?status=REWARDED"],
  ];
  return (
    <>
      <PageHead title="Overview"><Link href="/admin/customers/new" className="btn btn-gold">Add customer</Link></PageHead>
      <dl className="grid grid-cols-2 gap-px bg-seam md:grid-cols-3 xl:grid-cols-5">
        {tiles.map(([label, value, href], i) => (
          <div key={label} className={`relative bg-steel p-5 hover:bg-[#34373b] ${i === 0 ? "max-md:col-span-2" : ""}`}>
            <dt className="text-mute"><Link href={href} className="after:absolute after:inset-0">{label}</Link></dt>
            <dd className="mt-1 font-head text-6xl leading-none font-black text-gold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Section title="Expiring within 7 days">
        {list.length ? (
          <Table label="Members expiring within 7 days" head={["Name", "Phone", "Plan", "End date", "Remaining"]}>
            {list.map((c) => (
              <tr key={c.id}>
                <td><Link className="font-medium text-white underline-offset-4 hover:underline" href={`/admin/customers/${c.id}`}>{c.name}</Link></td>
                <td className="whitespace-nowrap"><a dir="ltr" href={`tel:${c.phone}`}>{c.phone}</a></td>
                <td>{planLabel[c.plan.code]}</td><td className="whitespace-nowrap">{formatDay(c.endDate)}</td><td><Remaining end={c.endDate} /></td>
              </tr>
            ))}
          </Table>
        ) : <Empty>No membership ends in the next 7 days.</Empty>}
      </Section>
    </>
  );
}
