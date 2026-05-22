// dynamic sidebar implementation
// create array per user, admin, superadmin 
// in the array for each user, it contains each of their sidebar items

import type { IconType } from "react-icons";
import { HiHome, HiCog, HiUserGroup, HiShieldCheck } from "react-icons/hi2";

interface sidebarProps {
    icon: IconType;
    name: string;
    link: string;
} // used for each array, each user can pass these props into their sidebar

export const userSidebar: sidebarProps[] = [
    { icon: HiHome, name: "Dashboard", link: "/user" },
    { icon: HiCog, name: "User Settings", link: "/user/usersettings" },
    { icon: HiUserGroup, name: "User Management", link: "/admin/users" },
    { icon: HiShieldCheck, name: "KYC Management", link: "/admin/kyc" },
];

export const adminSidebar: sidebarProps[] = [
    { icon: HiHome, name: "Dashboard", link: "/admin" },
    { icon: HiCog, name: "Settings", link: "/admin/settings" },
    { icon: HiUserGroup, name: "User Management", link: "/admin/users" },
    { icon: HiShieldCheck, name: "KYC Management", link: "/admin/kyc" },
];

export const superadminSidebar: sidebarProps[] = [
    ...adminSidebar,
];

const sidebars: Record<string, sidebarProps[]> = {
    user: userSidebar,
    admin: adminSidebar,
    superadmin: superadminSidebar,
};

export function getSidebarForRole(role: "user" | "admin" | "superadmin") {
    return sidebars[role] || userSidebar;
}