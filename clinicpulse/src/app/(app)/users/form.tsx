"use client";
import { useActionState } from "react";
import { addUser, type FormState } from "../admin-actions";
const inp = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
export function AddUserForm({ roles }: { roles: string[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addUser, undefined);
  return (
    <form action={action} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm">Name<input name="name" required className={inp} /></label>
        <label className="text-sm">Email<input name="email" type="email" required className={inp} /></label>
        <label className="text-sm">Role<select name="role" className={inp}>{roles.map((r) => <option key={r} value={r}>{r.toLowerCase()}</option>)}</select></label>
        <label className="text-sm">Temporary password<input name="password" type="text" autoComplete="new-password" minLength={10} className={inp} /><span className="mt-1 block text-xs text-slate-500">10+ characters, a letter and a number.</span></label>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button disabled={pending} className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">Add person</button>
        {state?.message && <span className="text-sm text-emerald-700" role="status">{state.message}</span>}
        {state?.error && <span className="text-sm text-rose-700" role="alert">{state.error}</span>}
      </div>
    </form>
  );
}
