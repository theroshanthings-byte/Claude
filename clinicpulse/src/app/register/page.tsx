import Link from "next/link";
import { RegisterForm } from "@/components/auth-forms";
import { Brand } from "@/components/nav";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center"><Brand /></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-lg font-semibold">Create your ClinicPulse account</h1>
          <p className="mb-5 mt-1 text-sm text-slate-600">Takes about 3 minutes. You can start with sample data.</p>
          <RegisterForm />
        </div>
        <p className="mt-4 text-center text-sm text-slate-600">Already have an account? <Link className="font-medium text-brand-700" href="/login">Sign in</Link></p>
      </div>
    </main>
  );
}
