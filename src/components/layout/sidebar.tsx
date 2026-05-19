"use client";

import Link from "next/link";
import {
  HiChevronLeft,
  HiChevronRight,
  HiHome,
  HiCog,
  HiUserGroup,
  HiShieldCheck,
} from "react-icons/hi2";
import { useSideBarStore } from "@/stores/useSideBarStore";

export default function SideBar() {
  const isOpen = useSideBarStore((state) => state.isOpen);
  const toggle = useSideBarStore((state) => state.toggle);

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
        className={`fixed top-6 z-50 flex h-8 w-8 items-center cursor-pointer justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:bg-slate-50 ${
          isOpen ? "left-60" : "left-20"
        }`}
      >
        {isOpen ? (
          <HiChevronLeft className="h-4 w-4" />
        ) : (
          <HiChevronRight className="h-4 w-4" />
        )}
      </button>
      <aside
        className={`shrink-0 border-r border-slate-200 bg-slate-100 h-screen overflow-hidden transition-[width] duration-200 ${
          isOpen ? "w-64" : "w-24"
        }`}
        aria-hidden={!isOpen}
      >
        <div className="p-4 border-b border-slate-200">
          <div
            className={`flex items-center gap-3 ${
              isOpen ? "" : "justify-center"
            }`}
          >
            <div className="h-10 w-10 rounded-full bg-slate-300" />
            <div className={isOpen ? "block" : "hidden"}>
              <p className="text-sm font-semibold text-slate-800">
                Juan Dela Cruz
              </p>
              <Link
                href="#"
                className="text-xs text-slate-500 hover:text-slate-700"
              >
                View Profile
              </Link>
            </div>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          <Link
            href="/admin"
            className={`flex items-center rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-200 ${
              isOpen ? "gap-2" : "justify-center"
            }`}
          >
            <HiHome className="h-4 w-4" />
            <span className={isOpen ? "inline" : "hidden"}>Dashboard</span>
          </Link>
          <Link
            href="/user/usersettings"
            className={`flex items-center rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-200 ${
              isOpen ? "gap-2" : "justify-center"
            }`}
          >
            <HiCog className="h-4 w-4" />
            <span className={isOpen ? "inline" : "hidden"}>User Settings</span>
          </Link>
        </nav>

        <div
          className={`px-3 mt-6 text-[11px] uppercase tracking-wide text-slate-500 ${
            isOpen ? "block" : "hidden"
          }`}
        >
          Superadmin
        </div>
        <nav className="p-3 space-y-1">
          <Link
            href="/admin/users"
            className={`flex items-center rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-200 ${
              isOpen ? "gap-2" : "justify-center"
            }`}
          >
            <HiUserGroup className="h-4 w-4" />
            <span className={isOpen ? "inline" : "hidden"}>
              User Management
            </span>
          </Link>
          <Link
            href="/admin/kyc"
            className={`flex items-center rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-200 ${
              isOpen ? "gap-2" : "justify-center"
            }`}
          >
            <HiShieldCheck className="h-4 w-4" />
            <span className={isOpen ? "inline" : "hidden"}>KYC Management</span>
          </Link>
        </nav>
      </aside>
    </>
  );
}
