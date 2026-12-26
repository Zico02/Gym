"use client";

import Link from "next/link";
import { sendJoinRequest, sendMessage } from "@/app/[lang]/actions";
import { ActionForm, Honeypot, SelectField, Submit, TextArea, TextField } from "@/components/form";
import type { Dictionary, Lang } from "@/content";

type Common = { form: Dictionary["form"]; errors: Dictionary["errors"] };

export function JoinForm({ lang, form: f, errors, plans, selected }: Common & {
  lang: Lang; plans: { code: string; label: string }[]; selected: string;
}) {
  return (
    <ActionForm action={sendJoinRequest} schema="join" errors={errors} className="panel grid gap-6 p-6 sm:p-8"
      success={
        <div className="panel p-6 sm:p-8">
          <h2 className="mb-3 text-4xl text-gold">{f.doneTitle}</h2>
          <p className="mb-6 text-lg">{f.doneText}</p>
          <Link className="btn btn-line" href={`/${lang}`}>{f.back}</Link>
        </div>
      }>
      <TextField name="name" label={f.name} autoComplete="name" />
      <TextField name="phone" label={f.phone} hint={f.phoneHint} type="tel" autoComplete="tel" dir="ltr" className="rtl:text-right" />
      <SelectField name="plan" label={f.plan} defaultValue={selected}>
        {plans.map((p) => <option key={p.code} value={p.code}>{p.label}</option>)}
      </SelectField>
      <TextField name="referredBy" label={f.referredBy} hint={f.referredHint} optional={f.optional} autoComplete="off" />
      <Honeypot />
      <Submit pendingLabel={f.sending} className="btn btn-gold min-h-13 text-lg">{f.submit}</Submit>
      <p className="text-sm text-mute">{f.privacy}</p>
    </ActionForm>
  );
}

export function ContactForm({ form: f, errors, contact: c }: Common & { contact: Dictionary["contact"] }) {
  return (
    <ActionForm action={sendMessage} schema="contact" errors={errors} className="grid gap-5"
      success={<p className="border-s-4 border-gold ps-4 text-lg text-white">{c.sent}</p>}>
      <TextField name="name" label={f.name} autoComplete="name" />
      <TextField name="phone" label={f.phone} type="tel" autoComplete="tel" dir="ltr" className="rtl:text-right" />
      <TextArea name="message" label={c.message} />
      <Honeypot />
      <div><Submit pendingLabel={c.sending}>{c.send}</Submit></div>
    </ActionForm>
  );
}
