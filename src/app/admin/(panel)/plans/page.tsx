import type { Metadata } from "next";
import { PriceForm } from "@/components/admin/forms";
import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Plans" };

export default async function Plans() {
  await requireAdmin();
  const plans = await db().plan.findMany({ orderBy: { months: "asc" } });
  return (
    <>
      <PageHead title="Plans" />
      <p className="mb-6 max-w-2xl">A new price shows on the website straight away and applies to new subscriptions. Past subscriptions keep the price that was paid.</p>
      <div className="grid gap-5 md:grid-cols-3">{plans.map((p) => <PriceForm key={p.id} id={p.id} code={p.code} price={p.price} />)}</div>
    </>
  );
}
