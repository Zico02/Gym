import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelSubscription, deactivateCustomer } from "../../../actions";
import { ConfirmDialog } from "@/components/admin/dialogs";
import { EditCustomerForm, QuickAction, RenewForm } from "@/components/admin/forms";
import { RewardCell } from "@/components/admin/reward-cell";
import { Empty, MemberBadge, PageHead, PaymentBadge, ReferralBadge, Remaining, Section, Table } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDay, memberStatus, today } from "@/lib/dates";
import { db } from "@/lib/db";
import { money, planLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Customer" };

export default async function CustomerProfile({ params }: PageProps<"/admin/customers/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [c, plans] = await Promise.all([
    db().customer.findUnique({
      where: { id },
      include: {
        plan: true,
        subscriptions: { include: { plan: true }, orderBy: { createdAt: "desc" } },
        referredBy: { include: { referrer: true } },
        referrals: { include: { referred: { include: { plan: true } } }, orderBy: { createdAt: "desc" } },
        rewards: { include: { newCustomer: true, admin: true }, orderBy: { createdAt: "desc" } },
      },
    }),
    db().plan.findMany({ orderBy: { months: "asc" }, select: { code: true, price: true } }),
  ]);
  if (!c) notFound();

  const latestPaid = c.subscriptions.filter((s) => s.status === "CONFIRMED")
    .sort((a, b) => b.confirmedAt!.getTime() - a.confirmedAt!.getTime())[0];
  const hasUnpaid = c.subscriptions.some((s) => s.status === "PENDING");
  const nameLink = "font-medium text-white underline-offset-4 hover:underline";

  return (
    <>
      <PageHead title={c.name}><MemberBadge status={memberStatus(c)} /></PageHead>
      <dl className="grid grid-cols-2 gap-px bg-seam lg:grid-cols-6 [&>div]:bg-steel [&>div]:p-4 [&_dd]:font-bold [&_dd]:text-white [&_dt]:text-sm [&_dt]:text-mute">
        <div><dt>Phone</dt><dd><a dir="ltr" href={`tel:${c.phone}`}>{c.phone}</a></dd></div>
        <div><dt>Plan</dt><dd>{planLabel[c.plan.code]}</dd></div>
        <div><dt>Start date</dt><dd>{formatDay(c.startDate)}</dd></div>
        <div><dt>End date</dt><dd>{formatDay(c.endDate)}</dd></div>
        <div><dt>Remaining</dt><dd><Remaining end={c.endDate} /></dd></div>
        <div><dt>Free months earned</dt><dd>{c.rewards.length}</dd></div>
      </dl>

      <Section title="Customers they referred">
        {c.referrals.length ? (
          <Table label="Customers they referred" head={["New customer", "Plan", "Referral", "Reward"]}>
            {c.referrals.map((r) => (
              <tr key={r.id} className="align-top">
                <td><Link className={nameLink} href={`/admin/customers/${r.referredId}`}>{r.referred.name}</Link></td>
                <td>{planLabel[r.referred.plan.code]}</td>
                <td><ReferralBadge status={r.status} /></td>
                <td><RewardCell referral={r} referrer={c} friend={r.referred.name} /></td>
              </tr>
            ))}
          </Table>
        ) : <Empty>No referrals yet. To add one, choose {c.name} as the referrer when you add the new customer.</Empty>}
        <p className="mt-4">
          {c.referredBy
            ? <>{c.name} was referred by <Link className={nameLink} href={`/admin/customers/${c.referredBy.referrerId}`}>{c.referredBy.referrer.name}</Link>.</>
            : <span className="text-mute">Nobody referred {c.name}.</span>}
        </p>
      </Section>

      <Section title="Free months received">
        {c.rewards.length ? (
          <Table label="Free months received" head={["Date", "For bringing", "Old end date", "New end date", "Added by"]}>
            {c.rewards.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap">{formatDay(today(r.createdAt))}</td>
                <td><Link className={nameLink} href={`/admin/customers/${r.newCustomerId}`}>{r.newCustomer.name}</Link></td>
                <td className="whitespace-nowrap">{formatDay(r.oldEndDate)}</td>
                <td className="whitespace-nowrap">{formatDay(r.newEndDate)}</td>
                <td>{r.admin.name}</td>
              </tr>
            ))}
          </Table>
        ) : <Empty>No free months yet.</Empty>}
      </Section>

      <Section title="Subscription history">
        <Table label="Subscription history" head={["Plan", "Amount", "Start", "End", "Payment", ""]}>
          {c.subscriptions.map((s) => (
            <tr key={s.id}>
              <td>{planLabel[s.plan.code]}</td>
              <td className="whitespace-nowrap">{money(s.amount)}</td>
              <td className="whitespace-nowrap">{formatDay(s.startDate ?? s.requestedStart)}</td>
              <td className="whitespace-nowrap">{formatDay(s.endDate)}</td>
              <td><PaymentBadge status={s.status} /></td>
              <td>
                <div className="flex flex-wrap items-start justify-end gap-2">
                  {s.status === "PENDING" && <QuickAction kind="confirmPayment" id={s.id} />}
                  {(s.status === "PENDING" || s.id === latestPaid?.id) && (
                    <ConfirmDialog trigger={s.status === "PENDING" ? "Cancel" : "Undo payment"} title={s.status === "PENDING" ? "Cancel this subscription?" : "Undo this payment?"}
                      action={cancelSubscription} schema="byId" values={{ id: s.id }} submit={s.status === "PENDING" ? "Cancel subscription" : "Undo payment"} pendingLabel="Saving…">
                      <p>{s.status === "PENDING"
                        ? "It stays in the history as cancelled."
                        : `Use this only if the payment was confirmed by mistake. The end date goes back to ${s.previousEnd ? formatDay(s.previousEnd) : "none"}.`}</p>
                    </ConfirmDialog>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Section>

      <div className="mt-10 grid items-start gap-6 xl:grid-cols-2">
        <section className="panel p-6">
          <h2 className="mb-4 text-2xl text-white">Renew or change plan</h2>
          {c.deactivatedAt ? <p className="text-mute">Reactivate this customer first.</p>
            : hasUnpaid ? <p className="text-mute">Confirm or cancel the unpaid subscription first.</p>
            : <><p className="mb-5 text-mute">The new period starts when the current one ends, or today if it has expired.</p>
                <RenewForm customerId={c.id} plans={plans} current={c.plan.code} /></>}
        </section>
        <section className="panel p-6">
          <h2 className="mb-4 text-2xl text-white">Details</h2>
          <EditCustomerForm customer={{ id: c.id, name: c.name, phone: c.phone, notes: c.notes }} />
          <div className="mt-6 border-t border-seam pt-6">
            {c.deactivatedAt ? <QuickAction kind="reactivate" id={c.id} /> : (
              <ConfirmDialog trigger="Deactivate customer" title={`Deactivate ${c.name}?`} action={deactivateCustomer} schema="byId" values={{ id: c.id }} submit="Deactivate" pendingLabel="Saving…">
                <p>Their history is kept and the end date does not change. You can reactivate them at any time.</p>
              </ConfirmDialog>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
