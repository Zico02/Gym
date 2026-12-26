import type { Metadata } from "next";
import Link from "next/link";
import { rejectRequest } from "../../actions";
import { ConfirmDialog } from "@/components/admin/dialogs";
import { Empty, PageHead, Section, Table } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDay, today } from "@/lib/dates";
import { db } from "@/lib/db";
import { planLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Join requests" };

export default async function Requests() {
  await requireAdmin();
  const [pending, handled] = await Promise.all([
    db().joinRequest.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, take: 200, include: { plan: true } }),
    db().joinRequest.findMany({ where: { status: { not: "PENDING" } }, orderBy: { handledAt: "desc" }, take: 20, include: { plan: true } }),
  ]);
  return (
    <>
      <PageHead title="Join requests" />
      {pending.length ? (
        <Table label="Pending join requests" head={["Received", "Name", "Phone", "Plan", "Referred by", ""]}>
          {pending.map((r) => (
            <tr key={r.id}>
              <td className="whitespace-nowrap">{formatDay(today(r.createdAt))}</td>
              <td className="font-medium text-white">{r.name}</td>
              <td className="whitespace-nowrap"><a dir="ltr" href={`tel:${r.phone}`}>{r.phone}</a></td>
              <td>{planLabel[r.plan.code]}</td>
              <td>{r.referredBy ?? "—"}</td>
              <td>
                <div className="flex justify-end gap-2">
                  <Link className="btn btn-gold" href={`/admin/customers/new?request=${r.id}`}>Approve</Link>
                  <ConfirmDialog trigger="Reject" title={`Reject ${r.name}?`} action={rejectRequest} schema="byId" values={{ id: r.id }} submit="Reject request" pendingLabel="Saving…">
                    <p>No customer is created. The request stays in the list below.</p>
                  </ConfirmDialog>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      ) : <Empty>No pending requests. New ones from the website appear here.</Empty>}
      {handled.length > 0 && (
        <Section title="Recently handled">
          <Table label="Handled join requests" head={["Handled", "Name", "Plan", "Result"]}>
            {handled.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap">{r.handledAt ? formatDay(today(r.handledAt)) : "—"}</td><td>{r.name}</td><td>{planLabel[r.plan.code]}</td>
                <td>{r.customerId ? <Link className="text-white underline underline-offset-4" href={`/admin/customers/${r.customerId}`}>Approved</Link> : "Rejected"}</td>
              </tr>
            ))}
          </Table>
        </Section>
      )}
    </>
  );
}
