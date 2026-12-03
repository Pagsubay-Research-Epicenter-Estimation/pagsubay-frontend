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
      link: "/user/userhistoricalcatalog",
    },
  ],
  sidebarSettings: [
    { icon: CiSettings, name: "User Settings", link: "/user/usersettings" },
    { icon: HiLogout, name: "Logout", action: "logout" },
  ],
};

export const adminSidebar: SidebarConfig = {
  sidebarMenu: [
    {
      icon: HiMap,
      name: "Historical Catalog",
      link: "/admin/adminhistoricalcatalog",
    },
    {
      icon: HiShieldCheck,
      name: "Submission Approval",
      link: "/admin/adminsubmissionapproval",
    },
  ],
  sidebarSettings: [
    { icon: CiSettings, name: "User Settings", link: "/admin/adminsettings" },
    { icon: HiLogout, name: "Logout", action: "logout" },
  ],
};

export const superadminSidebar: SidebarConfig = {
  sidebarMenu: [
    {
      icon: HiMap,
      name: "Historical Catalog",
      link: "/superadmin/superadminhistoricalcatalog",
    },
    {
      icon: IoIosCheckmarkCircle,
      name: "Submission Approval",
      link: "/superadmin/superadminsubmissionapproval",
    },
    {
      icon: HiOutlineUserGroup,
      name: "User Management",
      link: "/superadmin",
    },
    {
      icon: HiOutlineUserAdd,
      name: "KYC Management",
      link: "/superadmin/superadminkycmanagement",
    },
  ],
  sidebarSettings: [
    {
      icon: CiSettings,
      name: "User Settings",
      link: "/superadmin/superadminsettings",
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
