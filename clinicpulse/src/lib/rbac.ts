import type { Role } from "@prisma/client";

/** Permission matrix. Roles are cumulative from VIEWER upwards except where noted. */
export const PERMISSIONS = {
  "view:dashboard": ["OWNER", "ADMIN", "MANAGER", "DOCTOR", "RECEPTIONIST", "VIEWER"],
  "view:financials": ["OWNER", "ADMIN", "MANAGER"],
  "edit:data": ["OWNER", "ADMIN", "MANAGER", "RECEPTIONIST"],
  "edit:plan": ["OWNER", "ADMIN", "MANAGER"],
  "import:data": ["OWNER", "ADMIN", "MANAGER"],
  "manage:settings": ["OWNER", "ADMIN"],
  "manage:users": ["OWNER", "ADMIN"],
  "reset:demo": ["OWNER", "ADMIN"],
} as const satisfies Record<string, Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role, perm: Permission): boolean {
  return (PERMISSIONS[perm] as readonly Role[]).includes(role);
}
