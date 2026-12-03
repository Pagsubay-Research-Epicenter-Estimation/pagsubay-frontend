export type Role = "USER" | "ADMIN" | "SUPER_ADMIN";

export type CurrentUser = {
  id: string;
  email: string;
  role: Role;
  firstName: string;
  lastName: string;
  // Profile fields are not yet persisted by the backend.
  jobtitle?: string;
  organization?: string;
};

const roles: Record<Role, number> = { USER: 0, ADMIN: 1, SUPER_ADMIN: 2 };

export function canAccess(role: Role, minimumRole: Role): boolean {
  return Object.hasOwn(roles, role) && roles[role] >= roles[minimumRole];
}

export function getHomeRoute(role: Role): string {
  switch (role) {
    case "SUPER_ADMIN": return "/superadmin";
    case "ADMIN": return "/admin";
    case "USER": return "/user";
    default: return "/login";
  }
}
