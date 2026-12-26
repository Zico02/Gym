import Link from "next/link";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/nav";
import { Logo } from "@/components/logo";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "../actions";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const [requests, eligible, messages] = await Promise.all([
    db().joinRequest.count({ where: { status: "PENDING" } }),
    db().referral.count({ where: { status: "ELIGIBLE" } }),
    db().contactMessage.count({ where: { readAt: null } }),
  ]);
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
      <a href="#main" className="sr-only z-50 bg-gold p-3 text-ink focus:not-sr-only focus:fixed">Skip to content</a>
      <aside className="border-seam p-4 max-lg:border-b lg:border-e">
        <div className="lg:sticky lg:top-4">
          <div className="mb-4 flex items-center justify-between lg:mb-8">
            <Link href="/admin"><Logo /></Link>
            <form action={logout} className="lg:hidden"><button className="btn btn-line">Sign out</button></form>
          </div>
          <AdminNav {...{ requests, eligible, messages }} />
          <div className="mt-8 border-t border-seam pt-5 max-lg:hidden">
            <p className="mb-3 truncate text-sm text-mute">{admin.email}</p>
            <form action={logout}><button className="btn btn-line w-full">Sign out</button></form>
          </div>
        </div>
      </aside>
      <main id="main" className="min-w-0 p-4 py-7 sm:p-8">{children}</main>
    </div>
  );
}
