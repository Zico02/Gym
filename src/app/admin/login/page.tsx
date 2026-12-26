import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionForm, Submit, TextField } from "@/components/form";
import { Logo } from "@/components/logo";
import { currentAdmin } from "@/lib/auth";
import { adminErrors } from "@/lib/labels";
import { login } from "../actions";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <div className="panel w-full max-w-sm p-7">
        <Logo />
        <h1 className="mt-8 mb-6 text-4xl text-white">Admin sign in</h1>
        <ActionForm action={login} schema="login" errors={adminErrors} className="grid gap-5">
          <TextField name="email" label="Email" type="email" autoComplete="username" />
          <TextField name="password" label="Password" type="password" autoComplete="current-password" />
          <Submit pendingLabel="Signing in…">Sign in</Submit>
        </ActionForm>
      </div>
    </main>
  );
}
