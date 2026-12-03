import type { Role } from "@/lib/types/auth";

const roles: Record<Role, number> = { USER: 0, ADMIN: 1, SUPER_ADMIN: 2 };

export function canAccess(role: Role, minimumRole: Role): boolean {
  return Object.hasOwn(roles, role) && roles[role] >= roles[minimumRole];
}

export function getHomeRoute(role: Role): string {
  switch (role) {
    case "SUPER_ADMIN": return "/super-admin";
    case "ADMIN": return "/admin";
    case "USER": return "/user";
    default: return "/login";
  }
}
