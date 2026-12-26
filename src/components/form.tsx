"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { parseForm, type FormState, type SchemaName } from "@/lib/validation";

type Ctx = { fields: Record<string, string>; pending: boolean };
const FormContext = createContext<Ctx>({ fields: {}, pending: false });

type Props = {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  schema: SchemaName;
  /** Translations of the validation keys. */
  errors: Record<string, string>;
  children: ReactNode;
  className?: string;
  onSuccess?: () => void;
  /** Replaces the form once it has been accepted. */
  success?: ReactNode;
};

/** Checks the shared schema in the browser first; the server action checks it again. */
export function ActionForm({ action, schema, errors, children, className, onSuccess, success }: Props) {
  const [state, dispatch, pending] = useActionState(action, null);
  const [local, setLocal] = useState<Record<string, string> | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef(onSuccess);
  useEffect(() => { done.current = onSuccess; });

  const keys = local ?? state?.fields ?? {};
  const fields = Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, errors[v] ?? v]));
  const hasFieldErrors = Object.keys(fields).length > 0;

  useEffect(() => { if (state?.ok) done.current?.(); }, [state]);
  useEffect(() => {
    if (hasFieldErrors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [local, state, hasFieldErrors]);

  if (state?.ok && success) return <div role="status">{success}</div>;
  const error = hasFieldErrors ? errors.form : local ? undefined : state?.error;

  return (
    <FormContext value={{ fields, pending }}>
      <form
        ref={form} action={dispatch} noValidate className={className}
        onSubmit={(e) => {
          e.preventDefault();
          if (pending) return;
          const data = new FormData(e.currentTarget);
          const result = parseForm(schema, data);
          if (result.fields) return setLocal(result.fields);
          setLocal(null);
          startTransition(() => dispatch(data));
        }}
      >
        {children}
        <div aria-live="polite" className="empty:hidden">
          {error && !pending ? <p className="font-medium text-alert">{errors[error] ?? error}</p> : null}
          {state?.ok && state.message && !pending && !hasFieldErrors ? <p className="font-medium text-good">{state.message}</p> : null}
        </div>
      </form>
    </FormContext>
  );
}

export function Submit({ children, pendingLabel, className = "btn btn-gold", ...rest }: ComponentProps<"button"> & { pendingLabel: string }) {
  const { pending } = useContext(FormContext);
  return <button type="submit" className={className} {...rest} disabled={pending || rest.disabled}>{pending ? pendingLabel : children}</button>;
}

type FieldProps = { name: string; label: string; hint?: string; optional?: string };

function Wrap({ id, label, hint, optional, error, children }: FieldProps & { id: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium text-white">
        {label}{optional ? <span className="font-normal text-mute"> ({optional})</span> : null}
      </label>
      {children}
      {error ? <p id={`${id}-e`} className="text-sm text-alert">{error}</p> : hint ? <p id={`${id}-h`} className="text-sm text-mute">{hint}</p> : null}
    </div>
  );
}

function useField(name: string, hint?: string) {
  const id = useId();
  const error = useContext(FormContext).fields[name];
  return { id, error, props: { id, name, "aria-invalid": !!error, "aria-describedby": error ? `${id}-e` : hint ? `${id}-h` : undefined } };
}

export function TextField({ name, label, hint, optional, className = "", ...rest }: FieldProps & Omit<ComponentProps<"input">, "name">) {
  const f = useField(name, hint);
  return (
    <Wrap {...{ name, label, hint, optional }} id={f.id} error={f.error}>
      <input {...rest} {...f.props} required={!optional} className={`field ${className}`} />
    </Wrap>
  );
}

export function TextArea({ name, label, hint, optional, ...rest }: FieldProps & Omit<ComponentProps<"textarea">, "name">) {
  const f = useField(name, hint);
  return (
    <Wrap {...{ name, label, hint, optional }} id={f.id} error={f.error}>
      <textarea rows={4} {...rest} {...f.props} required={!optional} className="field" />
    </Wrap>
  );
}

export function SelectField({ name, label, hint, optional, children, ...rest }: FieldProps & Omit<ComponentProps<"select">, "name">) {
  const f = useField(name, hint);
  return (
    <Wrap {...{ name, label, hint, optional }} id={f.id} error={f.error}>
      <select {...rest} {...f.props} required={!optional} className="field">{children}</select>
    </Wrap>
  );
}

/** Invisible to people; bots that fill every field reveal themselves. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="sr-only">
      <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}
