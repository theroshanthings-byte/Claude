"use client";
import { useActionState } from "react";
import { loginAction, registerAction } from "@/app/actions";
import { Field, inputCls } from "./ui";

export function LoginForm({ demoEmail, demoPassword }: { demoEmail: string; demoPassword: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Field label="Email"><input name="email" type="email" autoComplete="email" required className={inputCls} defaultValue={demoEmail} /></Field>
      <Field label="Password"><input name="password" type="password" autoComplete="current-password" required className={inputCls} defaultValue={demoPassword} /></Field>
      {state?.error && <p role="alert" className="rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-lg bg-brand-700 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-60">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Field label="Your name"><input name="name" required className={inputCls} placeholder="Dr. Meera Shah" /></Field>
      <Field label="Clinic or practice group name"><input name="organisation" required className={inputCls} placeholder="Shah Family Clinic" /></Field>
      <Field label="Work email"><input name="email" type="email" required className={inputCls} /></Field>
      <Field label="Password" hint="At least 10 characters, including a letter and a number."><input name="password" type="password" autoComplete="new-password" required className={inputCls} /></Field>
      {state?.error && <p role="alert" className="rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-lg bg-brand-700 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-60">{pending ? "Creating account…" : "Create account"}</button>
    </form>
  );
}
