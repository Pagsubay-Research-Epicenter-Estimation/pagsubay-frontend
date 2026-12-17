"use client";

import React from "react";
import dynamic from "next/dynamic";
import PageHeader from "@/components/shared/pageHeader";
import { HiMap } from "react-icons/hi";

/** The page's title card, drawn over the map's top-left corner. */
const header = (
  <PageHeader
    title="Historical Catalog"
    description="View intensity reports"
    icon={HiMap}
  />
);

// The map only works in the browser, so it is only drawn there, with the title
// card already in its place in the meantime. Being made in the browser also
// means React has no server HTML to compare it with, so browser extensions that
// tag its fields (fdprocessedid) no longer cause hydration errors.
const HistoricalCatalogMap = dynamic(
  () => import("@/components/features/historicalCatalogMapLibre"),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-full bg-white">
        <div className="absolute left-5 top-5">{header}</div>
      </div>
    ),
  },
);

export default function AdminHistoricalCatalogPage() {
  // The admin layout pads every page by 2rem (p-8). The negative margin and the
  // extra 4rem of height undo that here, so the map reaches the sidebar and all
  // four edges of the window without making the page scroll.
  return (
    <div className="-m-8 h-[calc(100%+4rem)]">
      <HistoricalCatalogMap header={header} />
    </div>
  );
}
