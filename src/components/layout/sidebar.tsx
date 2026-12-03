"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { logout } from "@/lib/api/services/auth";
import { toast } from "sonner";
import { useUserManagementStore } from "@/stores/useUserManagementStore";
import { useUser } from "@/lib/hooks/useUser";
import { getSidebarForRole } from "@/lib/config/sidebarConfig";
import PhivolcsLogo from "@/components/shared/phivolcslogo";

export default function SideBar({
  role = "user",
}: {
  role?: "user" | "admin" | "superadmin";
}) {
  const { data: user } = useUser();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      await queryClient.cancelQueries();
      queryClient.clear();
      useUserManagementStore.getState().reset();
      queryClient.setQueryData(["user"], null);
      router.replace("/login");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Logout failed.");
      setIsLoggingOut(false);
    }
  }
  const { sidebarMenu, sidebarSettings } = getSidebarForRole(role);

  const displayName = user
    ? `${user.firstName} ${user.lastName}`
    : "";
  const displayRole = user?.role ?? role;
  const readableRole = displayRole.replaceAll("_", " ").toLowerCase();

  return (
    <aside className="flex h-screen w-56 shrink-0 flex-col items-start gap-2.5 overflow-hidden rounded-r-[10px] border-r-2 border-slate-400 bg-slate-200 px-0 py-2.5 pl-2.5">
      <div className="flex w-full pt-6 pb-2.5 pr-1 pl-2.5 items-center self-stretch">
        <div className="flex items-center justify-center gap-2.5">
          {/* Placeholder for user avatar, using initials as a fallback */}
          <div className="h-9 w-9 flex items-center justify-center rounded-full bg-slate-800 text-white">
            <span className="text-base leading-none inline-block align-middle -translate-y-px">
              {user ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}` : ""}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-base text-black leading-tight">{displayName}</p>
            <p className="text-base font-bold text-slate-800 capitalize leading-tight">
              {readableRole}
            </p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="my-2 ml-2 w-45.75 border-t border-slate-500" />

      <nav className="flex w-full flex-col gap-4">
        <div className="flex flex-col gap-2">
          {sidebarMenu.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.link}
                href={item.link}
                className="flex w-[90%] items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 font-medium hover:bg-slate-300"
              >
                <Icon className="h-6 w-6" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>

        {/* Divider */}
        <div className="my-2 ml-2 w-45.75 border-t border-slate-500" />

        <div className="flex flex-col gap-2">
          {sidebarSettings.map((item) => {
            const Icon = item.icon;
            if (item.action === "logout") return (
              <button key="logout" type="button" onClick={handleLogout} disabled={isLoggingOut}
                className="flex w-[90%] items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 font-medium hover:bg-slate-300 disabled:opacity-50">
                <Icon className="h-6 w-6" />
                <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
              </button>
            );
            if (!item.link) {
              return null;
            }

            return (
              <Link
                key={item.link}
                href={item.link}
                className="flex w-[90%] items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 font-medium hover:bg-slate-300"
              >
                <Icon className="h-6 w-6" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mt-auto w-full flex items-center justify-center py-4">
        <div className="w-[90%] flex justify-center">
          <PhivolcsLogo
            variant="with-text"
            size="h-[43px]"
            className="w-45.75 transform -translate-x-2"
          />
        </div>
      </div>
    </aside>
  );
}
