import type { Metadata } from "next";
import Link from "next/link";
import { Filters } from "@/components/admin/filters";
import { Empty, MemberBadge, PageHead, Remaining, Table } from "@/components/admin/ui";
import type { Prisma } from "@/generated/prisma/client";
import { PlanCode } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/auth";
import { addDays, EXPIRING_WITHIN_DAYS, formatDay, memberStatus, today, type MemberStatus } from "@/lib/dates";
import { db } from "@/lib/db";
import { planLabel, statusLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Customers" };
const PAGE_SIZE = 25;

/** The same rules as memberStatus(), as a database filter. */
function statusFilter(status: MemberStatus): Prisma.CustomerWhereInput {
  const now = today();
  const soon = addDays(now, EXPIRING_WITHIN_DAYS);
  if (status === "DEACTIVATED") return { deactivatedAt: { not: null } };
  const endDate = { ACTIVE: { gt: soon }, EXPIRING: { gte: now, lte: soon }, EXPIRED: { lt: now }, UNPAID: null }[status];
  return { deactivatedAt: null, endDate };
}

export default async function Customers({ searchParams }: PageProps<"/admin/customers">) {
  await requireAdmin();
  const params = await searchParams;
  const get = (k: string) => (typeof params[k] === "string" ? params[k].trim() : "");
  const q = get("q").slice(0, 80);
  const plan = Object.hasOwn(PlanCode, get("plan")) ? (get("plan") as PlanCode) : "";
  const status = Object.hasOwn(statusLabel, get("status")) ? (get("status") as MemberStatus) : "";
  const sort = get("sort") === "desc" ? "desc" : "asc";
  const digits = q.replace(/\D/g, "").replace(/^0+/, "");

  const where: Prisma.CustomerWhereInput = {
    ...(plan && { plan: { code: plan } }),
    ...(status && statusFilter(status)),
    ...(q && { OR: [{ name: { contains: q, mode: "insensitive" } }, ...(digits.length >= 3 ? [{ phone: { contains: digits } }] : [])] }),
  };
  const total = await db().customer.count({ where });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(get("page"))) || 1));
  const rows = await db().customer.findMany({
    where, orderBy: [{ endDate: { sort, nulls: "last" } }, { name: "asc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
    include: { plan: true, _count: { select: { rewards: true } } },
  });
  const link = (p: number) => `/admin/customers?${new URLSearchParams({ q, plan, status, sort, page: String(p) })}`;

  return (
    <>
      <PageHead title="Customers"><Link href="/admin/customers/new" className="btn btn-gold">Add customer</Link></PageHead>
      <Filters key={`${q}|${plan}|${status}|${sort}`} {...{ q, plan, status, sort }} />
      <p className="mb-3 text-mute" aria-live="polite">{total} {total === 1 ? "customer" : "customers"}</p>
      {rows.length ? (
        <Table label="Customers" head={["Name", "Phone", "Plan", "Start date", "End date", "Remaining", "Free months", "Status"]}>
          {rows.map((c) => (
            <tr key={c.id} className="hover:bg-white/3">
              <td><Link className="font-medium text-white underline-offset-4 hover:underline" href={`/admin/customers/${c.id}`}>{c.name}</Link></td>
              <td className="whitespace-nowrap"><a dir="ltr" href={`tel:${c.phone}`}>{c.phone}</a></td>
              <td>{planLabel[c.plan.code]}</td>
              <td className="whitespace-nowrap">{formatDay(c.startDate)}</td>
              <td className="whitespace-nowrap">{formatDay(c.endDate)}</td>
              <td><Remaining end={c.endDate} /></td>
              <td className="tabular-nums">{c._count.rewards}</td>
              <td><MemberBadge status={memberStatus(c)} /></td>
            </tr>
          ))}
        </Table>
      ) : <Empty>{q || plan || status ? "No customer matches these filters." : "No customers yet. Add the first one."}</Empty>}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-5 flex items-center gap-4">
          {page > 1 && <Link className="btn btn-line" href={link(page - 1)}>Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link className="btn btn-line" href={link(page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
