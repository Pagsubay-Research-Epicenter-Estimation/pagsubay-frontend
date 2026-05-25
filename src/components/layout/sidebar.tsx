"use client";

import Link from "next/link";
import Image from "next/image";
import { getSidebarForRole } from "@/lib/config/sidebarConfig";

export default function SideBar({ role = "user" }: { role?: "user" | "admin" | "superadmin" }) {
  const items = getSidebarForRole(role);

  return (
    <aside className="flex h-256 w-56 shrink-0 flex-col items-start gap-2.5 overflow-hidden rounded-r-[10px] border-r-2 border-slate-400 bg-slate-200 px-0 py-2.5 pl-2.5">
      <div className="flex w-full pt-6 pb-2.5 pr-1 pl-2.5 items-center gap-2.5 self-stretch">
        <div className="flex items-center gap-3">
          {/* Placeholder for user profile picture */}
          <div className="h-11 w-11">
            <Image src="/phivolcslogo.png" alt="PHIVOLCS Logo" className="h-full w-full object-cover" width={40} height={40} />
          </div>
          <div>
            {/* Placeholder for user name and profile link */}
            <p className="text-base font-semibold text-slate-800">Juan Dela Cruz</p>
            <Link href="#" className="text-base text-slate-500 hover:text-slate-700">
              View Profile
            </Link>
          </div>
        </div>

      </div>

      <nav className="flex w-full flex-col gap-0.5 pr-4 pt-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.link}
              href={item.link}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-300"
            >
              <Icon className="h-4 w-4" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
