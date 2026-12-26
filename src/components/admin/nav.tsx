"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ requests, eligible, messages }: { requests: number; eligible: number; messages: number }) {
  const path = usePathname();
  const items: [string, string, number?][] = [
    ["/admin", "Overview"], ["/admin/customers", "Customers"], ["/admin/referrals", "Referrals", eligible],
    ["/admin/requests", "Join requests", requests], ["/admin/messages", "Messages", messages], ["/admin/plans", "Plans"],
  ];
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map(([href, label, count]) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className="flex min-h-11 shrink-0 items-center justify-between gap-3 rounded-sm px-3 font-medium -outline-offset-3 hover:bg-white/5 aria-[current=page]:bg-seam aria-[current=page]:text-white">
            {label}
            {count ? <span className="min-w-6 rounded-sm bg-gold px-1.5 text-center text-sm font-bold text-ink">{count}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
