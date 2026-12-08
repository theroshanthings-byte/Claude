import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { LoginForm } from "@/components/auth-forms";
import { Brand } from "@/components/nav";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo/seed";

export default async function LoginPage() {
  if (await getAuth()) redirect("/dashboard");
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center"><Brand /></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-lg font-semibold">Sign in</h1>
          <p className="mb-5 mt-1 text-sm text-slate-600">See how your clinic is doing and what to do next.</p>
          <LoginForm demoEmail={DEMO_EMAIL} demoPassword={DEMO_PASSWORD} />
          <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
            <strong>Demo:</strong> {DEMO_EMAIL} / {DEMO_PASSWORD} — fully synthetic data for a fictional clinic.
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-slate-600">New clinic? <Link className="font-medium text-brand-700" href="/register">Create an account</Link></p>
      </div>
    </main>
  );
}
