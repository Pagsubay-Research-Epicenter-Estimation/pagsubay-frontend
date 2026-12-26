"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { MENU_TOGGLE_ID } from "@/components/layout/app-sidebar";
import { getNavigation, type AppRole } from "@/lib/config/navigation";
import { useSideBarStore } from "@/stores/useSideBarStore";
import { cn } from "@/lib/utils";
import phivolcsLogo from "../../../public/images/PhivolcsLogo.png";

/**
 * The app's top bar: white, with the brand block as wide as the sidebar
 * under it, its edge carrying on the sidebar's. On the Historical Catalog it
 * holds the search fields, which lay themselves out by the room the bar
 * gives them, as the panel beside it comes and goes; below 1024px they drop
 * to a row of their own under it, and the Menu button opens the sidebar,
 * which also holds the account. On other pages, from 1024px, it is just the
 * brand block, heading the sidebar.
 */
export default function TopBar({
  role,
  searchSlot,
  className,
}: {
  role: AppRole;
  /** Where the map page draws its search fields. */
  searchSlot?: (element: HTMLDivElement | null) => void;
  className?: string;
}) {
  const isMenuOpen = useSideBarStore((state) => state.isOpen);
  const toggleMenu = useSideBarStore((state) => state.toggle);
  const { home } = getNavigation(role);

  return (
    <header
      className={cn(
        "relative z-30 flex shrink-0 flex-wrap border-b border-pagsubay-slate-200 bg-white lg:flex-nowrap",
        className,
      )}
    >
      <Link
        href={home}
        // As tall as the bar from 1024px, so its edge reaches the sidebar's
        // when the fields take two lines.
        className="flex h-14 shrink-0 items-center gap-2.5 pl-3 pr-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pagsubay-sky-600 lg:h-auto lg:min-h-14 lg:w-64 lg:border-r lg:border-pagsubay-slate-200 xl:w-72"
      >
        <Image src={phivolcsLogo} alt="PHIVOLCS" width={36} height={36} className="size-9 object-contain" priority />
        <span className="flex flex-col">
          <span className="text-xl font-bold leading-none tracking-tight text-pagsubay-sky-700">
            Pagsubay
          </span>
          {/* Left out where the block is 256px wide, which it would wrap in. */}
          <span className="mt-1 hidden text-[11px] font-medium uppercase leading-none tracking-[0.08em] text-pagsubay-slate-600 sm:block lg:hidden xl:block">
            Earthquake intensity reports
          </span>
        </span>
      </Link>

      <button
        id={MENU_TOGGLE_ID}
        type="button"
        onClick={toggleMenu}
        aria-controls="app-sidebar"
        aria-expanded={isMenuOpen}
        className="flex h-14 items-center gap-2 px-3 text-sm font-medium text-pagsubay-slate-700 transition-colors duration-150 hover:bg-pagsubay-slate-100 hover:text-pagsubay-slate-900 active:bg-pagsubay-slate-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pagsubay-sky-600 motion-reduce:transition-none lg:hidden"
      >
        {isMenuOpen ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
        <span className="max-sm:sr-only">Menu</span>
      </button>

      {searchSlot ? (
        <div
          ref={searchSlot}
          className="@container order-last basis-full lg:order-none lg:flex lg:min-w-0 lg:flex-1 lg:basis-auto lg:items-center"
        />
      ) : null}
    </header>
  );
}
