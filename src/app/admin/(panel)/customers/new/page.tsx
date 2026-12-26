import type { Metadata } from "next";
import Link from "next/link";
import { CreateCustomerForm } from "@/components/admin/forms";
import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { toDay, today } from "@/lib/dates";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Add customer" };

export default async function NewCustomer({ searchParams }: PageProps<"/admin/customers/new">) {
  await requireAdmin();
  const { request: requestId } = await searchParams;
  const [plans, request] = await Promise.all([
    db().plan.findMany({ orderBy: { months: "asc" }, select: { code: true, price: true } }),
    typeof requestId === "string"
      ? db().joinRequest.findFirst({ where: { id: requestId, status: "PENDING" }, include: { plan: true } })
      : null,
  ]);
  const existing = request && (await db().customer.findUnique({ where: { phone: request.phone } }));
  return (
    <>
      <PageHead title={request ? "Approve join request" : "Add customer"} />
      {existing ? (
        <div className="panel grid max-w-2xl justify-items-start gap-4 p-6">
          <p><strong className="text-white">{existing.name}</strong> is already registered with this phone number. Renew their subscription instead. Existing members do not count as referrals.</p>
          <Link className="btn btn-gold" href={`/admin/customers/${existing.id}`}>Open {existing.name}</Link>
        </div>
      ) : (
        <CreateCustomerForm plans={plans} today={toDay(today())} request={request && {
          id: request.id, name: request.name, phone: request.phone, plan: request.plan.code, referredBy: request.referredBy ?? "",
        }} />
      )}
    </>
  );
}
