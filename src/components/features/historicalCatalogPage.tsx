"use client";

import dynamic from "next/dynamic";
import { ShellSlot } from "@/components/layout/shell-slots";

/** A field's stand-in in the top bar, at the field's size. */
const FIELD_STANDIN = "h-10 rounded-md border border-pagsubay-slate-200 bg-pagsubay-slate-50";

/**
 * While the map loads: stand-ins for the top bar's search fields, sized as
 * they are so nothing shifts when they arrive, a grey map and an empty panel.
 */
function LoadingCatalog() {
  return (
    <>
      <ShellSlot name="header">
        <div
          aria-hidden="true"
          className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-2 px-3 pb-3 pt-2 lg:py-2 @min-[620px]:flex @min-[620px]:items-center"
        >
          <span className={`${FIELD_STANDIN} @min-[620px]:max-w-md @min-[620px]:flex-1`} />
          <span className={`${FIELD_STANDIN} w-32 @min-[720px]:w-36 @min-[960px]:w-44`} />
          <span className={`${FIELD_STANDIN} @min-[620px]:w-40 @min-[960px]:w-52`} />
          <span className={`${FIELD_STANDIN} @min-[620px]:w-21`} />
        </div>
      </ShellSlot>
      <ShellSlot name="panel">
        <div className="size-full bg-white" />
      </ShellSlot>
      <div
        role="status"
        aria-label="Loading the map"
        className="h-full bg-pagsubay-slate-200 motion-safe:animate-pulse"
      />
    </>
  );
}

/**
 * The Historical Catalog, shared by all three roles' routes. The map only
 * works in the browser, so it is only drawn there: being made in the browser
 * also means React has no server HTML to compare it with, so browser
 * extensions that tag its fields (fdprocessedid) cause no hydration errors.
 */
const HistoricalCatalogMap = dynamic(
  () => import("@/components/features/historicalCatalogMapLibre"),
  { ssr: false, loading: LoadingCatalog },
);

export default function HistoricalCatalogPage() {
  return <HistoricalCatalogMap />;
}
