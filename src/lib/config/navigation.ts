import type { LucideIcon } from "lucide-react";
import { ClipboardCheck, Map, Settings, UserPlus, Users } from "lucide-react";

export type AppRole = "user" | "admin" | "superadmin";

export type NavLink = { icon: LucideIcon; name: string; link: string };

export type Navigation = {
  /** Where the brand block leads: the page the role lands on after login. */
  home: string;
  /** The page links at the top of the sidebar. */
  pages: NavLink[];
  /** At the foot of the sidebar, above Log out and the account. */
  settings: NavLink;
};

const NAVIGATION: Record<AppRole, Navigation> = {
  user: {
    home: "/user",
    pages: [{ icon: Map, name: "Historical Catalog", link: "/user/historical-catalog" }],
    settings: { icon: Settings, name: "Settings", link: "/user/settings" },
  },
  admin: {
    home: "/admin",
    pages: [
      { icon: Map, name: "Historical Catalog", link: "/admin/historical-catalog" },
      { icon: ClipboardCheck, name: "Submission Approval", link: "/admin/submission-approval" },
    ],
    settings: { icon: Settings, name: "Settings", link: "/admin/settings" },
  },
  superadmin: {
    home: "/super-admin",
    pages: [
      { icon: Map, name: "Historical Catalog", link: "/super-admin/historical-catalog" },
      { icon: ClipboardCheck, name: "Submission Approval", link: "/super-admin/submission-approval" },
      { icon: Users, name: "User Management", link: "/super-admin" },
      { icon: UserPlus, name: "KYC Management", link: "/super-admin/kyc-management" },
    ],
    settings: { icon: Settings, name: "Settings", link: "/super-admin/settings" },
  },
};

export function getNavigation(role: AppRole): Navigation {
  return NAVIGATION[role];
}
