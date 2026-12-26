"use client";

import Form from "next/form";
import Link from "next/link";
import { planLabel, statusLabel } from "@/lib/labels";

export function Filters({ q, plan, status, sort }: Record<"q" | "plan" | "status" | "sort", string>) {
  const send = (e: React.ChangeEvent<HTMLSelectElement>) => e.currentTarget.form?.requestSubmit();
  return (
    <Form action="/admin/customers" role="search" className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_auto_auto]">
      <input className="field" type="search" name="q" defaultValue={q} aria-label="Search by name or phone" placeholder="Name or phone" />
      <select className="field" name="plan" defaultValue={plan} onChange={send} aria-label="Plan">
        <option value="">All plans</option>
        {Object.entries(planLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <select className="field" name="status" defaultValue={status} onChange={send} aria-label="Status">
        <option value="">All statuses</option>
        {Object.entries(statusLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <select className="field" name="sort" defaultValue={sort} onChange={send} aria-label="Sort by">
        <option value="asc">Ends soonest</option>
        <option value="desc">Ends latest</option>
      </select>
      <button className="btn btn-gold">Search</button>
      {(q || plan || status) && <Link className="btn btn-line" href="/admin/customers">Clear</Link>}
    </Form>
  );
}
