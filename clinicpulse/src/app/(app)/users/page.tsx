import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { PageHeader, Card, Table, SectionTitle } from "@/components/ui";
import { changeRole, removeUser } from "../admin-actions";
import { AddUserForm } from "./form";

const ROLE_HELP: [string, string][] = [
  ["Owner", "Everything, including billing plan and admins."], ["Admin", "Settings, users, all data."], ["Manager", "All data, import, growth plans. No settings."],
  ["Doctor", "Dashboard summary and clinic pages. Cannot open Revenue, Expenses or Financial Health, export finance reports, or edit data."], ["Receptionist", "Add enquiries, appointments and bills."], ["Viewer", "Read-only dashboards."],
];

export default async function UsersPage() {
  const auth = await requireAuth();
  if (!can(auth.role, "manage:users")) redirect("/dashboard");
  const members = await prisma.membership.findMany({ where: { organisationId: auth.organisationId }, include: { user: { select: { name: true, email: true } } }, orderBy: { createdAt: "asc" } });
  const roles = ["ADMIN", "MANAGER", "DOCTOR", "RECEPTIONIST", "VIEWER"].filter((r) => auth.role === "OWNER" || r !== "ADMIN");
  return (
    <div>
      <PageHeader title="Users & Roles" subtitle="Who can see and change what. People only ever see clinics in this organisation." />
      <Card>
        <Table head={["Name", "Email", "Role", ""]} rows={members.map((m) => {
          const locked = m.role === "OWNER" || m.userId === auth.user.id || (auth.role !== "OWNER" && m.role === "ADMIN");
          return [m.user.name, m.user.email, locked ? m.role.toLowerCase() : (
            <form key="r" action={changeRole} className="flex gap-1"><input type="hidden" name="id" value={m.id} /><select name="role" defaultValue={m.role} className="rounded border border-slate-300 px-1.5 py-1 text-xs">{roles.map((r) => <option key={r} value={r}>{r.toLowerCase()}</option>)}</select><button className="rounded border border-slate-300 px-2 py-1 text-xs">Save</button></form>
          ), locked ? "" : <form key="d" action={removeUser}><input type="hidden" name="id" value={m.id} /><button className="text-xs text-slate-500 hover:text-rose-700">Remove</button></form>];
        })} />
      </Card>
      <SectionTitle>Add a person</SectionTitle>
      <AddUserForm roles={roles} />
      <SectionTitle>What each role can do</SectionTitle>
      <Card><Table head={["Role", "Access"]} rows={ROLE_HELP} /></Card>
    </div>
  );
}
