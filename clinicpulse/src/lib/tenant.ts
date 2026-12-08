import "server-only";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import { requireAuth, type AuthContext } from "./auth";
import { can, type Permission } from "./rbac";

export class ForbiddenError extends Error {}

/**
 * Resolve the clinic the current user may act on. The clinic MUST belong to the user's organisation -
 * this is the application-level tenant boundary. Every data query then filters by the returned clinicId.
 */
export async function getClinicContext(perm: Permission = "view:dashboard") {
  const auth = await requireAuth();
  if (!can(auth.role, perm)) throw new ForbiddenError("You do not have permission for this action.");
  const clinic = auth.clinicId
    ? await prisma.clinic.findFirst({ where: { id: auth.clinicId, organisationId: auth.organisationId, deletedAt: null } })
    : await prisma.clinic.findFirst({ where: { organisationId: auth.organisationId, deletedAt: null }, orderBy: { createdAt: "asc" } });
  if (!clinic) redirect("/onboarding");
  return { auth, clinic };
}

/** Assert an arbitrary clinic id belongs to the auth context's organisation. */
export async function assertClinicAccess(auth: AuthContext, clinicId: string) {
  const c = await prisma.clinic.findFirst({ where: { id: clinicId, organisationId: auth.organisationId, deletedAt: null }, select: { id: true } });
  if (!c) throw new ForbiddenError("Clinic not found.");
  return c.id;
}

export async function audit(clinicId: string | null, userId: string | null, action: string, entity?: string, entityId?: string, meta?: object) {
  await prisma.auditLog.create({ data: { clinicId, userId, action, entity, entityId, meta: meta as object | undefined } });
}
