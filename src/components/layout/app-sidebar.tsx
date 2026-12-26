"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { DisplayOptions } from "@/components/features/mapLayersControl";
import { Disclosure, DisclosureChevron } from "@/components/shared/disclosure";
import { getNavigation, type AppRole, type NavLink } from "@/lib/config/navigation";
import { useLogout } from "@/lib/mutations/auth-mutations";
import { useUser } from "@/lib/queries/auth-queries";
import { useMapLayerStore } from "@/stores/useMapLayerStore";
import { useSideBarStore } from "@/stores/useSideBarStore";
import { cn } from "@/lib/utils";

/** The id of the top bar's Menu button, which gets the focus back on Escape. */
export const MENU_TOGGLE_ID = "menu-toggle";

/** A full-width sidebar row: a page link, or Log out. */
const ROW =
  "group flex h-10 w-full items-center gap-3 px-3 text-left text-sm font-medium text-pagsubay-slate-700 transition-colors duration-150 hover:bg-pagsubay-slate-100 hover:text-pagsubay-slate-900 active:bg-pagsubay-slate-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pagsubay-sky-600 motion-reduce:transition-none";
const ROW_ICON = "size-4.5 shrink-0 text-pagsubay-slate-500";

function PageLink({ link, current }: { link: NavLink; current: boolean }) {
  const { icon: Icon, name, link: href } = link;
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        ROW,
        "aria-[current=page]:bg-pagsubay-sky-50 aria-[current=page]:font-semibold aria-[current=page]:text-pagsubay-sky-800",
      )}
    >
      <Icon className={cn(ROW_ICON, "group-aria-[current=page]:text-pagsubay-sky-700")} aria-hidden="true" />
      {name}
    </Link>
  );
}

/**
 * Historical Catalog while it is the page shown: a dropdown holding the
 * map's display options. Both start open.
 */
function CatalogDropdown({ link }: { link: NavLink }) {
  const [isOpen, setIsOpen] = useState(true);
  const layer = useMapLayerStore((state) => state.layer);
  const setLayer = useMapLayerStore((state) => state.setLayer);
  const { icon: Icon, name } = link;

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-current="page"
        aria-expanded={isOpen}
        aria-controls="catalog-options"
        className={cn(
          ROW,
          "bg-pagsubay-sky-50 font-semibold text-pagsubay-sky-800 hover:bg-pagsubay-sky-100 hover:text-pagsubay-sky-900 active:bg-pagsubay-sky-100",
        )}
      >
        <Icon className={cn(ROW_ICON, "text-pagsubay-sky-700")} aria-hidden="true" />
        <span className="flex-1">{name}</span>
        <DisclosureChevron isOpen={isOpen} className="text-pagsubay-sky-700" />
      </button>
      <Disclosure id="catalog-options" isOpen={isOpen}>
        <DisplayOptions selected={layer} onSelect={setLayer} />
      </Disclosure>
    </div>
  );
}

/**
 * The white sidebar: the page links (Historical Catalog opening into the
 * map's display options while it is shown), then at the foot Settings, Log
 * out and who is signed in. From 1024px it is always shown beside the page;
 * below that it is a drawer over a scrim, opened from the top bar's Menu
 * button.
 */
export default function AppSidebar({ role, className }: { role: AppRole; className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: user } = useUser();
  const { mutateAsync: logout, isPending: isLoggingOut } = useLogout();
  const isOpen = useSideBarStore((state) => state.isOpen);
  const close = useSideBarStore((state) => state.close);
  const sidebarRef = useRef<HTMLElement>(null);
  const { pages, settings } = getNavigation(role);

  const name = user ? `${user.firstName} ${user.lastName}` : "";
  const initials = user ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}` : "";
  const roleLabel = (user?.role ?? role).replaceAll("_", " ").toLowerCase();

  async function handleLogout() {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Logout failed.");
    }
  }

  // Opened as a drawer, it takes the focus; Escape closes it and hands the
  // focus back to the Menu button.
  useEffect(() => {
    if (!isOpen || window.matchMedia("(min-width: 1024px)").matches) return;
    sidebarRef.current?.querySelector<HTMLElement>("a, button, input")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      close();
      document.getElementById(MENU_TOGGLE_ID)?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={close}
        className={cn(
          "absolute inset-0 z-30 bg-pagsubay-slate-900/30 transition-opacity duration-200 lg:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <aside
        ref={sidebarRef}
        id="app-sidebar"
        aria-label="Menu"
        className={cn(
          "absolute inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] shrink-0 flex-col overflow-y-auto border-r border-pagsubay-slate-200 bg-white shadow-xl ease-drawer",
          // Opening shows it at once, so the focus can move into it; closing
          // hides it only once it has slid away, so a closed drawer can't be
          // tabbed into. Under reduced motion it fades instead of sliding.
          isOpen
            ? "translate-x-0 opacity-100 transition-[translate,opacity] duration-[240ms] motion-reduce:transition-opacity"
            : "invisible -translate-x-full transition-[translate,opacity,visibility] duration-200 motion-reduce:translate-x-0 motion-reduce:opacity-0 motion-reduce:transition-[opacity,visibility]",
          "lg:visible lg:static lg:z-auto lg:w-64 lg:max-w-none lg:translate-x-0 lg:shadow-none lg:transition-none xl:w-72",
          className,
        )}
      >
        <nav aria-label="Pages" className="flex flex-col py-1.5">
          {pages.map((link) =>
            link.link === pathname && link.link.endsWith("/historical-catalog") ? (
              <CatalogDropdown key={link.link} link={link} />
            ) : (
              <PageLink key={link.link} link={link} current={pathname === link.link} />
            ),
          )}
        </nav>

        <div className="mt-auto border-t border-pagsubay-slate-200">
          <div className="py-1.5">
            <PageLink link={settings} current={pathname === settings.link} />
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              className={cn(ROW, "disabled:cursor-wait disabled:text-pagsubay-slate-500")}
            >
              <LogOut className={ROW_ICON} aria-hidden="true" />
              {isLoggingOut ? "Logging out…" : "Log out"}
            </button>
          </div>
          <div className="flex items-center gap-3 border-t border-pagsubay-slate-200 px-3 py-3">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-pagsubay-sky-700 text-[13px] font-bold text-white"
            >
              {initials}
            </span>
            <p className="flex min-w-0 flex-col leading-tight">
              <span className="sr-only">Signed in as </span>
              <span title={name} className="truncate text-sm font-semibold text-pagsubay-slate-900">
                {name}
              </span>
              <span className="truncate text-xs capitalize text-pagsubay-slate-600">{roleLabel}</span>
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
