import type { Role } from "@/lib/types/auth";

const roles: readonly Role[] = ["USER", "ADMIN", "SUPER_ADMIN"];

export function canAccess(role: Role, requiredRole: Role): boolean {
  return roles.includes(role) && role === requiredRole;
}

export function getHomeRoute(role: Role): string {
  switch (role) {
    case "SUPER_ADMIN": return "/super-admin";
    case "ADMIN": return "/admin";
    case "USER": return "/user";
    default: return "/login";
  }
}
