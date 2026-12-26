"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import AppSidebar from "@/components/layout/app-sidebar";
import TopBar from "@/components/layout/top-bar";
import { ShellSlotsContext } from "@/components/layout/shell-slots";
import type { AppRole } from "@/lib/config/navigation";
import { useSideBarStore } from "@/stores/useSideBarStore";
import { cn } from "@/lib/utils";

/**
 * Every signed-in page: the top bar, then the sidebar beside the page. On
 * the Historical Catalog the top bar also holds the search fields, the
 * sidebar the map's display options, and a panel the month's earthquakes:
 * from 1024px a column the whole height of the window at its right edge,
 * the top bar stopping at it; below that it sits under the map, which fills
 * the rest. Other pages sit on the slate ground, which from 1024px runs to
 * the top of the window, the brand block heading the sidebar.
 */
export default function AppShell({
  role,
  children,
}: {
  role: AppRole;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isMap = pathname.endsWith("/historical-catalog");
  const isMenuOpen = useSideBarStore((state) => state.isOpen);
  const closeMenu = useSideBarStore((state) => state.close);
  const [header, setHeader] = useState<HTMLElement | null>(null);
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const slots = useMemo(() => ({ header, panel }), [header, panel]);

  // Following a page link from the drawer closes it.
  useEffect(() => closeMenu(), [pathname, closeMenu]);

  // So does widening the window to 1024px, where the sidebar stops being a
  // drawer, so what the drawer covered never stays inert.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (wide.matches) closeMenu();
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, [closeMenu]);

  return (
    <ShellSlotsContext value={slots}>
      <div className="flex h-dvh flex-col overflow-hidden bg-pagsubay-slate-100 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:grid-rows-[auto_minmax(0,1fr)]">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-white px-3 py-2 text-sm font-semibold text-pagsubay-sky-800 focus:not-sr-only focus:absolute focus:left-3 focus:top-3"
        >
          Skip to content
        </a>
        <TopBar
          role={role}
          searchSlot={isMap ? setHeader : undefined}
          className={cn("lg:col-start-1 lg:row-start-1", isMap && "lg:col-span-2")}
        />
        {/*
          Below 1024px the drawer covers everything under the top bar, the
          panel too, and while it is open what it covers is inert, so the
          focus can't go behind it; from 1024px these sit in the shell's
          grid themselves.
        */}
        <div className="relative flex min-h-0 flex-1 flex-col lg:contents">
          <AppSidebar role={role} className="lg:col-start-1 lg:row-start-2" />
          <main
            id="main"
            inert={isMenuOpen}
            className={cn(
              "min-h-0 min-w-0 lg:col-start-2",
              isMap
                ? "relative flex-[55_1_0%] lg:row-start-2"
                : "flex-1 overflow-y-auto lg:row-span-2 lg:row-start-1",
            )}
          >
            {isMap ? (
              children
            ) : (
              <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
            )}
          </main>
          {isMap ? (
            // Shown while it holds a panel that isn't tucked away: under the
            // map below 1024px, sharing the height with it 45 to 55.
            <div
              ref={setPanel}
              inert={isMenuOpen}
              className="min-h-0 flex-[45_1_0%] border-t border-pagsubay-slate-200 bg-white empty:hidden has-[>[hidden]]:hidden lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:w-80 lg:border-l lg:border-t-0 xl:w-90"
            />
          ) : null}
        </div>
      </div>
    </ShellSlotsContext>
  );
}
