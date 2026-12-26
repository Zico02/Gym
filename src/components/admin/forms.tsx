"use client";

import { confirmPayment, createCustomer, markRead, reactivateCustomer, renewCustomer, updateCustomer, updatePrice } from "@/app/admin/actions";
import { ActionForm, SelectField, Submit, TextArea, TextField } from "@/components/form";
import type { PlanCode } from "@/generated/prisma/enums";
import { adminErrors, money, planLabel } from "@/lib/labels";
import { ReferrerPicker } from "./referrer-picker";

type PlanOption = { code: PlanCode; price: number };

const PlanSelect = ({ plans, value }: { plans: PlanOption[]; value?: string }) => (
  <SelectField name="plan" label="Plan" defaultValue={value ?? "MONTHLY"}>
    {plans.map((p) => <option key={p.code} value={p.code}>{planLabel[p.code]} · {money(p.price)}</option>)}
  </SelectField>
);

const Paid = () => (
  <label className="flex min-h-11 items-center gap-3">
    <input type="checkbox" name="paid" className="size-5 accent-gold" />
    <span><span className="font-medium text-white">Payment received</span> <span className="text-mute">(the subscription starts only when paid)</span></span>
  </label>
);

export function CreateCustomerForm({ plans, today, request }: {
  plans: PlanOption[]; today: string;
  request?: { id: string; name: string; phone: string; plan: string; referredBy: string } | null;
}) {
  return (
    <ActionForm action={createCustomer} schema="createCustomer" errors={adminErrors} className="panel grid max-w-2xl gap-6 p-6">
      {request && <input type="hidden" name="joinRequestId" value={request.id} />}
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField name="name" label="Full name" defaultValue={request?.name} autoComplete="off" />
        <TextField name="phone" label="Phone" type="tel" dir="ltr" defaultValue={request?.phone} autoComplete="off" />
        <PlanSelect plans={plans} value={request?.plan} />
        <TextField name="startDate" label="Start date" type="date" defaultValue={today} hint="Use a past date to enter a current member." />
      </div>
      <Paid />
      {request?.referredBy && <p>In the join form they wrote: <strong className="text-white">“{request.referredBy}”</strong></p>}
      <ReferrerPicker hint={request?.referredBy ?? ""} />
      <TextArea name="notes" label="Notes" optional="optional" />
      <div><Submit pendingLabel="Saving…">Add customer</Submit></div>
    </ActionForm>
  );
}

export function EditCustomerForm({ customer }: { customer: { id: string; name: string; phone: string; notes: string | null } }) {
  return (
    <ActionForm action={updateCustomer} schema="updateCustomer" errors={adminErrors} className="grid gap-5">
      <input type="hidden" name="id" value={customer.id} />
      <TextField name="name" label="Full name" defaultValue={customer.name} autoComplete="off" />
      <TextField name="phone" label="Phone" type="tel" dir="ltr" defaultValue={customer.phone} autoComplete="off" />
      <TextArea name="notes" label="Notes" optional="optional" defaultValue={customer.notes ?? ""} />
      <div><Submit className="btn btn-line" pendingLabel="Saving…">Save changes</Submit></div>
    </ActionForm>
  );
}

export function RenewForm({ customerId, plans, current }: { customerId: string; plans: PlanOption[]; current: PlanCode }) {
  return (
    <ActionForm action={renewCustomer} schema="renew" errors={adminErrors} className="grid gap-5">
      <input type="hidden" name="customerId" value={customerId} />
      <PlanSelect plans={plans} value={current} />
      <Paid />
      <div><Submit pendingLabel="Saving…">Renew</Submit></div>
    </ActionForm>
  );
}

export function PriceForm({ id, code, price }: { id: string; code: PlanCode; price: number }) {
  return (
    <ActionForm action={updatePrice} schema="price" errors={adminErrors} className="panel grid gap-5 p-6">
      <h2 className="text-3xl text-white">{planLabel[code]}</h2>
      <input type="hidden" name="id" value={id} />
      <TextField name="price" label="Price (MAD)" type="number" inputMode="numeric" min={1} step={1} defaultValue={price} />
      <div><Submit pendingLabel="Saving…">Save price</Submit></div>
    </ActionForm>
  );
}

const quick = {
  confirmPayment: [confirmPayment, "Confirm payment", "btn btn-gold"],
  reactivate: [reactivateCustomer, "Reactivate", "btn btn-line"],
  markRead: [markRead, "Mark as read", "btn btn-line"],
} as const;

export function QuickAction({ kind, id }: { kind: keyof typeof quick; id: string }) {
  const [action, label, className] = quick[kind];
  return (
    <ActionForm action={action} schema="byId" errors={adminErrors}>
      <input type="hidden" name="id" value={id} />
      <Submit className={`${className} whitespace-nowrap`} pendingLabel="Saving…">{label}</Submit>
    </ActionForm>
  );
}
