// dynamic sidebar implementation
// create array per user, admin, superadmin
// in the array for each user, it contains each of their sidebar items

import type { IconType } from "react-icons";
import { CiSettings } from "react-icons/ci";
import { HiLogout, HiMap } from "react-icons/hi";
import { HiOutlineUserAdd, HiOutlineUserGroup } from "react-icons/hi";
import { HiShieldCheck } from "react-icons/hi2";
import { IoIosCheckmarkCircle } from "react-icons/io";

export type SidebarRole = "user" | "admin" | "superadmin";

export interface SidebarUser {
  icon: IconType;
  name: string;
  role: string;
}

export interface SidebarMenuItem {
  icon: IconType;
  name: string;
  link: string;
}

export interface SidebarSettingsItem {
  action?: "logout";
  icon: IconType;
  name: string;
  link?: string;
}

export interface SidebarConfig {
  sidebarMenu: SidebarMenuItem[];
  sidebarSettings: SidebarSettingsItem[];
}

export const userSidebar: SidebarConfig = {
  sidebarMenu: [
    {
      icon: HiMap,
      name: "Historical Catalog",
      link: "/user/historical-catalog",
    },
  ],
  sidebarSettings: [
    { icon: CiSettings, name: "User Settings", link: "/user/settings" },
    { icon: HiLogout, name: "Logout", action: "logout" },
  ],
};

export const adminSidebar: SidebarConfig = {
  sidebarMenu: [
    {
      icon: HiMap,
      name: "Historical Catalog",
      link: "/admin/historical-catalog",
    },
    {
      icon: HiShieldCheck,
      name: "Submission Approval",
      link: "/admin/submission-approval",
    },
  ],
  sidebarSettings: [
    { icon: CiSettings, name: "User Settings", link: "/admin/settings" },
    { icon: HiLogout, name: "Logout", action: "logout" },
  ],
};

export const superadminSidebar: SidebarConfig = {
  sidebarMenu: [
    {
      icon: HiMap,
      name: "Historical Catalog",
      link: "/super-admin/historical-catalog",
    },
    {
      icon: IoIosCheckmarkCircle,
      name: "Submission Approval",
      link: "/super-admin/submission-approval",
    },
    {
      icon: HiOutlineUserGroup,
      name: "User Management",
      link: "/super-admin",
    },
    {
      icon: HiOutlineUserAdd,
      name: "KYC Management",
      link: "/super-admin/kyc-management",
    },
  ],
  sidebarSettings: [
    {
      icon: CiSettings,
      name: "User Settings",
      link: "/super-admin/settings",
    },
    { icon: HiLogout, name: "Logout", action: "logout" },
  ],
};

const sidebars: Record<SidebarRole, SidebarConfig> = {
  user: userSidebar,
  admin: adminSidebar,
  superadmin: superadminSidebar,
};

export function getSidebarForRole(role: SidebarRole) {
  return sidebars[role] || userSidebar;
}
