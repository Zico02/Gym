import type { Metadata } from "next";
import { QuickAction } from "@/components/admin/forms";
import { Empty, PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDay, today } from "@/lib/dates";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Messages" };

export default async function Messages() {
  await requireAdmin();
  const rows = await db().contactMessage.findMany({ orderBy: [{ readAt: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }], take: 100 });
  return (
    <>
      <PageHead title="Messages" />
      {rows.length ? (
        <ul className="grid max-w-3xl gap-4">
          {rows.map((m) => (
            <li key={m.id} className={`panel p-5 ${m.readAt ? "opacity-70" : ""}`}>
              <p className="flex flex-wrap gap-x-4 text-mute">
                <strong className="text-white">{m.name}</strong><a dir="ltr" href={`tel:${m.phone}`}>{m.phone}</a><span>{formatDay(today(m.createdAt))}</span>
              </p>
              <p className="my-3 break-words whitespace-pre-wrap">{m.message}</p>
              {!m.readAt && <QuickAction kind="markRead" id={m.id} />}
            </li>
          ))}
        </ul>
      ) : <Empty>No messages yet.</Empty>}
    </>
  );
}
