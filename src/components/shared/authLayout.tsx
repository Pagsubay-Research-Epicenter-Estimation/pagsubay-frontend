import Image from "next/image";
import { cn } from "@/lib/utils";
import phivolcsLogo from "../../../public/images/PhivolcsLogo.png";

/**
 * The frame for signing in and registering. On a desktop, Pagsubay's sky-700
 * brand panel stands beside the form; on a phone it shrinks to a band above it,
 * like the app's top bar.
 */
export default function AuthLayout({
  children,
  className,
}: {
  children: React.ReactNode;
  /** Classes for the form side. */
  className?: string;
}) {
  return (
    <div className="min-h-dvh bg-pagsubay-slate-100 lg:grid lg:grid-cols-[minmax(22rem,5fr)_minmax(0,7fr)]">
      {/* The sky column runs the page's full height; its contents stay pinned while a long form scrolls. */}
      <div className="bg-pagsubay-sky-700 text-white">
        <header className="flex flex-col px-4 py-3 sm:px-6 lg:sticky lg:top-0 lg:h-dvh lg:justify-between lg:gap-10 lg:px-12 lg:py-10">
          <div className="flex items-center gap-3">
            {/* The emblem is drawn for white, so it keeps a white tile on the sky. */}
            <span className="grid size-10 shrink-0 place-items-center rounded-md bg-white p-1 lg:size-12">
              <Image
                src={phivolcsLogo}
                alt="PHIVOLCS"
                width={48}
                height={48}
                className="size-full object-contain"
                preload
              />
            </span>
            <span className="flex flex-col">
              <span className="text-xl font-bold leading-none tracking-tight lg:text-2xl">
                Pagsubay
              </span>
              <span className="mt-1 text-[11px] font-medium uppercase leading-none tracking-widest text-pagsubay-sky-100 lg:mt-1.5 lg:text-xs">
                Earthquake intensity reports
              </span>
            </span>
          </div>

          <p className="hidden max-w-md text-2xl font-medium leading-snug text-balance lg:block">
            Find an earthquake, read its felt reports, and see how the estimated
            epicenter compares with the published one.
          </p>

          <p className="hidden text-sm text-pagsubay-sky-100 lg:block">
            Epicenter Estimation Project · Pagsubay Research Team
          </p>
        </header>
      </div>

      <main
        className={cn(
          "flex justify-center px-4 py-6 sm:px-6 sm:py-10 lg:items-center lg:px-10 lg:py-12",
          className,
        )}
      >
        {children}
      </main>
    </div>
  );
}
