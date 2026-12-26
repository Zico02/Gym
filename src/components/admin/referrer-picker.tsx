"use client";

import { useEffect, useId, useState } from "react";
import { searchMembers, type MemberMatch } from "@/app/admin/actions";
import { statusLabel } from "@/lib/labels";

/** Links the new customer to an existing one. `hint` is what they wrote in the join form. */
export function ReferrerPicker({ hint }: { hint: string }) {
  const id = useId();
  const [query, setQuery] = useState(hint);
  const [result, setResult] = useState<{ query: string; matches: MemberMatch[]; failed?: boolean } | null>(null);
  const [chosen, setChosen] = useState<MemberMatch | null>(null);
  const q = query.trim();

  useEffect(() => {
    if (q.length < 2) return;
    let stale = false;
    const timer = setTimeout(() => {
      searchMembers(q).then(
        (matches) => !stale && setResult({ query: q, matches }),
        () => !stale && setResult({ query: q, matches: [], failed: true }),
      );
    }, 250);
    return () => { stale = true; clearTimeout(timer); };
  }, [q]);

  if (chosen) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 border border-gold p-3">
        <input type="hidden" name="referrerId" value={chosen.id} />
        <p>Referred by <strong className="text-white">{chosen.name}</strong> <span className="text-mute" dir="ltr">{chosen.phone}</span></p>
        <button type="button" className="btn btn-line" onClick={() => setChosen(null)}>Remove</button>
      </div>
    );
  }
  const current = result?.query === q ? result : null;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-medium text-white">Who referred them? <span className="font-normal text-mute">(optional)</span></label>
      {/* No name attribute: typed text alone never creates a referral, only a chosen customer does. */}
      <input id={id} className="field" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a customer by name or phone"
        onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} />
      <div aria-live="polite">
        {q.length < 2 ? <p className="text-sm text-mute">Select the existing customer from the list.</p>
          : !current ? <p className="text-sm text-mute">Searching…</p>
          : current.failed ? <p className="text-sm text-alert">The search failed. Type again to retry.</p>
          : !current.matches.length ? <p className="text-sm text-alert">No paying customer matches “{q}”. No referral will be saved.</p>
          : <ul className="divide-y divide-seam border border-seam">
              {current.matches.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => setChosen(m)} className="flex min-h-11 w-full flex-wrap justify-between gap-x-4 px-3 py-2 text-start hover:bg-white/5">
                    <span className="font-medium text-white">{m.name}</span>
                    <span className="text-mute"><span dir="ltr">{m.phone}</span> · {statusLabel[m.status]}, {m.endDate}</span>
                  </button>
                </li>
              ))}
            </ul>}
      </div>
    </div>
  );
}
