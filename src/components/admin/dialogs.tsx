"use client";

import { useId, useRef, type ReactNode } from "react";
import { addFreeMonth } from "@/app/admin/actions";
import { ActionForm, Submit } from "@/components/form";
import { adminErrors } from "@/lib/labels";
import type { FormState, SchemaName } from "@/lib/validation";

type DialogProps = {
  trigger: ReactNode; triggerClass?: string; title: string; children: ReactNode;
  action: (s: FormState, d: FormData) => Promise<FormState>; schema: SchemaName;
  values: Record<string, string>; submit: string; pendingLabel: string;
};

/** A button that opens a confirmation. Nothing is saved until the dialog's own button is pressed. */
export function ConfirmDialog({ trigger, triggerClass = "btn btn-line", title, children, action, schema, values, submit, pendingLabel }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <button type="button" className={triggerClass} onClick={() => dialog.current?.showModal()}>{trigger}</button>
      <dialog ref={dialog} aria-labelledby={titleId} className="panel w-[min(28rem,calc(100vw-2rem))] p-6 text-start">
        <h2 id={titleId} className="mb-4 text-3xl text-white">{title}</h2>
        <ActionForm action={action} schema={schema} errors={adminErrors} className="grid gap-5" onSuccess={() => dialog.current?.close()}>
          {children}
          {Object.entries(values).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" className="btn btn-line" onClick={() => dialog.current?.close()}>Close</button>
            <Submit pendingLabel={pendingLabel}>{submit}</Submit>
          </div>
        </ActionForm>
      </dialog>
    </>
  );
}

export type RewardProps = {
  referralId: string; referrer: string; friend: string; status: "PENDING" | "ELIGIBLE" | "REWARDED";
  /** Set when the referrer cannot receive a month right now. */
  blocked?: string;
  dates: { oldEnd: string; oldEndLabel: string; newEndLabel: string; expired: boolean } | null;
};

export function RewardButton(p: RewardProps) {
  const reasonId = useId();
  if (p.status === "REWARDED") return <span className="text-mute">Month added</span>;
  const reason = p.status === "PENDING" ? "The new customer needs a yearly subscription." : p.blocked;
  if (reason || !p.dates) {
    return (
      <div className="grid justify-items-start gap-1.5">
        <button type="button" disabled aria-describedby={reasonId} className="btn btn-line whitespace-nowrap">Add 1 free month</button>
        <p id={reasonId} className="max-w-60 text-sm text-mute">{reason}</p>
      </div>
    );
  }
  return (
    <ConfirmDialog trigger="Add 1 free month" triggerClass="btn btn-gold whitespace-nowrap" title={`Free month for ${p.referrer}`}
      action={addFreeMonth} schema="reward" values={{ referralId: p.referralId, expectedOldEnd: p.dates.oldEnd }} submit="Save" pendingLabel="Saving…">
      <p>{p.friend} took a yearly subscription.</p>
      <dl className="grid grid-cols-2 gap-px bg-seam [&>div]:bg-ink [&>div]:p-4 [&_dt]:text-sm [&_dt]:text-mute">
        <div><dt>Current end date</dt><dd className="text-lg font-bold">{p.dates.oldEndLabel}</dd></div>
        <div><dt>New end date</dt><dd className="text-lg font-bold text-gold">{p.dates.newEndLabel}</dd></div>
      </dl>
      {p.dates.expired && <p className="text-sm text-mute">This membership has expired, so the free month starts today.</p>}
    </ConfirmDialog>
  );
}
