import type { Metadata } from "next";
import Link from "next/link";
import { RewardCell } from "@/components/admin/reward-cell";
import { Empty, PageHead, ReferralBadge, Table } from "@/components/admin/ui";
import { ReferralStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { planLabel, referralLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Referrals" };

export default async function Referrals({ searchParams }: PageProps<"/admin/referrals">) {
  await requireAdmin();
  const { status: raw } = await searchParams;
  const status = typeof raw === "string" && Object.hasOwn(ReferralStatus, raw) ? (raw as ReferralStatus) : undefined;
  const [rows, groups] = await Promise.all([
    db().referral.findMany({
      where: { status }, orderBy: { updatedAt: "desc" }, take: 200,
      include: { referrer: true, referred: { include: { plan: true } } },
    }),
    db().referral.groupBy({ by: ["status"], _count: true }),
  ]);
  const tabs: [string, ReferralStatus | undefined][] = [["All", undefined], ...Object.values(ReferralStatus).map((s) => [referralLabel[s], s] as [string, ReferralStatus])];
  const nameLink = "font-medium text-white underline-offset-4 hover:underline";
  return (
    <>
      <PageHead title="Referrals" />
      <nav aria-label="Referral status" className="mb-5 flex flex-wrap gap-2">
        {tabs.map(([label, s]) => (
          <Link key={label} href={s ? `/admin/referrals?status=${s}` : "/admin/referrals"} aria-current={s === status ? "page" : undefined}
            className="btn btn-line aria-[current=page]:border-gold aria-[current=page]:text-gold">
            {label} {s ? groups.find((g) => g.status === s)?._count ?? 0 : groups.reduce((n, g) => n + g._count, 0)}
          </Link>
        ))}
      </nav>
      {rows.length ? (
        <Table label="Referrals" head={["Referrer", "New customer", "New customer's plan", "Status", "Reward"]}>
          {rows.map((r) => (
            <tr key={r.id} className="align-top">
              <td><Link className={nameLink} href={`/admin/customers/${r.referrerId}`}>{r.referrer.name}</Link></td>
              <td><Link className={nameLink} href={`/admin/customers/${r.referredId}`}>{r.referred.name}</Link></td>
              <td>{planLabel[r.referred.plan.code]}</td>
              <td><ReferralBadge status={r.status} /></td>
              <td><RewardCell referral={r} referrer={r.referrer} friend={r.referred.name} /></td>
            </tr>
          ))}
        </Table>
      ) : <Empty>No referrals here.</Empty>}
    </>
  );
}
