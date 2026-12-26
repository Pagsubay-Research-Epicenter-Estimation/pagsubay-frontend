"use client";

import { CircleAlert, RotateCw } from "lucide-react";
import { SectionBar } from "@/components/shared/sectionBar";
import { usePlaceSoils } from "@/lib/queries/soil-queries";
import { formatLocationLabel } from "@/lib/maps/location-search";
import {
  SOIL_GROUP_NAMES,
  SOIL_MAP_CLASSES,
  SOIL_MAP_CREDIT,
  soilMapClass,
} from "@/lib/maps/soil-types";
import { cn } from "@/lib/utils";
import type { LocationOption } from "@/lib/types/historical-catalog";
import type { PlaceSoils } from "@/lib/types/soil";

const percentFormat = new Intl.NumberFormat("en-PH", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Shares are kept to one decimal, so the smallest round to 0. */
export function formatPercent(percent: number) {
  return percent > 0 ? `${percentFormat.format(percent)}%` : "under 0.1%";
}

/*
 * What a tab of the place's details shows while its data loads, when it
 * fails, and when there is none: shared by the Population and Soil types tabs.
 */

/** A line saying what is loading, over the outline of what will appear. */
export function TabLoading({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 px-3 pb-4 pt-3">
      <p role="status" className="text-xs text-pagsubay-slate-600">{children}</p>
      <div aria-hidden="true" className="flex flex-col gap-2">
        <span className="h-4 w-3/5 rounded bg-pagsubay-slate-200 motion-safe:animate-pulse" />
        <span className="h-3 w-2/5 rounded bg-pagsubay-slate-100 motion-safe:animate-pulse" />
      </div>
      <ul aria-hidden="true" className="flex flex-col gap-3.5">
        {[0, 1, 2, 3].map((row) => (
          <li key={row} className="flex items-center justify-between gap-8">
            <span className="h-3 flex-1 rounded bg-pagsubay-slate-200 motion-safe:animate-pulse" />
            <span className="h-3 w-16 rounded bg-pagsubay-slate-200 motion-safe:animate-pulse" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What failed to load, and a button to load it again. */
export function TabError({
  children,
  onRetry,
  isRetrying = false,
}: {
  children: React.ReactNode;
  onRetry: () => void;
  isRetrying?: boolean;
}) {
  return (
    <div className="flex flex-col items-start gap-3 px-3 pb-4 pt-3">
      <div role="alert" className="flex items-start gap-2">
        <CircleAlert className="mt-0.5 size-4 shrink-0 text-pagsubay-red-700" aria-hidden="true" />
        <div>
          <p className="text-sm text-pagsubay-slate-800">{children}</p>
          <p className="mt-0.5 text-xs text-pagsubay-slate-600">
            Check your connection, then try again.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-pagsubay-slate-300 bg-white px-4 text-sm font-semibold text-pagsubay-slate-800 transition-colors duration-150 hover:bg-pagsubay-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 disabled:cursor-not-allowed disabled:border-pagsubay-slate-200 disabled:bg-pagsubay-slate-50 disabled:text-pagsubay-slate-500 motion-reduce:transition-none"
      >
        <RotateCw
          className={cn("size-4", isRetrying && "motion-safe:animate-spin")}
          aria-hidden="true"
        />
        {isRetrying ? "Trying again…" : "Try again"}
      </button>
    </div>
  );
}

/** Why there is nothing to show. */
export function TabNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mx-3 mb-4 mt-3 rounded-md border border-dashed border-pagsubay-slate-300 px-3 py-3 text-xs leading-relaxed text-pagsubay-slate-600">
      {children}
    </p>
  );
}

/** Where the tab's figures come from, under them. Kept in view on a desktop. */
export function TabSource({ children }: { children: React.ReactNode }) {
  return (
    <p className="border-t border-pagsubay-slate-200 px-3 py-2.5 text-xs leading-snug text-pagsubay-slate-600 lg:shrink-0">
      {children}
    </p>
  );
}

/** The map's soil classes in this place, largest first, as the legend names them. */
function soilClassShares(soils: PlaceSoils) {
  return SOIL_MAP_CLASSES.map((mapClass) => ({
    ...mapClass,
    percent: soils.groups
      .filter(({ group }) => mapClass.groups.includes(group))
      .reduce((sum, { percent }) => sum + percent, 0),
  }))
    .filter(({ percent }) => percent > 0)
    .sort((a, b) => b.percent - a.percent);
}

function Swatch({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("size-3 shrink-0 rounded-[2px] ring-1 ring-black/10", className)}
      style={{ backgroundColor: color }}
    />
  );
}

function SoilDetails({
  soils,
  location,
}: {
  soils: PlaceSoils;
  location: LocationOption;
}) {
  const classes = soilClassShares(soils);
  const noSoilData = Math.round((soils.waterPercent + soils.unmappedPercent) * 10) / 10;
  const soilCount = soils.soils.length + (soils.otherSoils?.count ?? 0);

  return (
    <>
      <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        {soils.soils.length === 0 ? (
          <TabNote>The soil map has no data for {location.name}.</TabNote>
        ) : (
          <>
            <div className="flex flex-col gap-4 px-3 pb-4 pt-3">
              <div>
                <h3 className="text-xs font-semibold text-pagsubay-slate-700">Soil groups</h3>
                {/* The same shares as the list below, as one bar. */}
                <div className="mt-2 flex h-3 gap-0.5 overflow-hidden rounded-sm" aria-hidden="true">
                  {classes.map((mapClass) => (
                    <span key={mapClass.id} style={{ flexGrow: mapClass.percent, backgroundColor: mapClass.color }} />
                  ))}
                  {noSoilData > 0 ? (
                    <span className="bg-pagsubay-slate-200" style={{ flexGrow: noSoilData }} />
                  ) : null}
                </div>
                <ul className="mt-2.5 flex flex-col gap-1.5 text-sm">
                  {classes.map((mapClass) => (
                    <li key={mapClass.id} className="flex items-center gap-2">
                      <Swatch color={mapClass.color} />
                      <span className="flex-1 text-pagsubay-slate-900">{mapClass.label}</span>
                      <span className="tabular-nums text-pagsubay-slate-900">
                        {formatPercent(mapClass.percent)}
                      </span>
                    </li>
                  ))}
                  {noSoilData > 0 ? (
                    <li className="flex items-center gap-2">
                      <Swatch color="#e2e8f0" />
                      <span className="flex-1 text-pagsubay-slate-600">Water, or no soil data</span>
                      <span className="tabular-nums text-pagsubay-slate-600">
                        {formatPercent(noSoilData)}
                      </span>
                    </li>
                  ) : null}
                </ul>
              </div>

              {soils.zones.length > 0 ? (
                <div>
                  <h3 className="text-xs font-semibold text-pagsubay-slate-700">Landscape</h3>
                  <p className="mt-0.5 text-sm tabular-nums text-pagsubay-slate-900">
                    {soils.zones
                      .map(({ zone, percent }) => `${zone} ${formatPercent(percent)}`)
                      .join(" · ")}
                  </p>
                </div>
              ) : null}
            </div>

            <section aria-labelledby="soil-types-list" className="pb-2">
              <SectionBar id="soil-types-list">
                Soil types ({soilCount})
              </SectionBar>
              <table className="mt-1 w-full">
                <thead>
                  <tr className="text-xs text-pagsubay-slate-600">
                    <th scope="col" className="px-3 py-2 text-left font-semibold">Soil</th>
                    <th scope="col" className="px-3 py-2 text-right font-semibold">Share of area</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pagsubay-slate-100 border-y border-pagsubay-slate-100">
                  {soils.soils.map((soil) => (
                    <tr key={soil.description}>
                      <th scope="row" className="px-3 py-2 text-left align-top font-normal">
                        <span className="flex items-start gap-2.5">
                          <Swatch color={soilMapClass(soil.group).color} className="mt-1" />
                          <span className="min-w-0">
                            <span className="block text-sm text-pagsubay-slate-900 wrap-break-word">
                              {soil.description}
                            </span>
                            <span className="block text-xs text-pagsubay-slate-600">
                              {[SOIL_GROUP_NAMES[soil.group], soil.zone].filter(Boolean).join(" · ")}
                            </span>
                          </span>
                        </span>
                      </th>
                      <td className="px-3 py-2 text-right align-top text-sm tabular-nums text-pagsubay-slate-900">
                        {formatPercent(soil.percent)}
                      </td>
                    </tr>
                  ))}
                  {soils.otherSoils ? (
                    <tr>
                      <th scope="row" className="py-2 pl-[2.125rem] pr-3 text-left text-sm font-normal text-pagsubay-slate-600">
                        {soils.otherSoils.count} smaller{" "}
                        {soils.otherSoils.count === 1 ? "soil" : "soils"}
                      </th>
                      <td className="px-3 py-2 text-right text-sm tabular-nums text-pagsubay-slate-600">
                        {formatPercent(soils.otherSoils.percent)}
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </section>
          </>
        )}
      </div>

      <TabSource>
        Source: {SOIL_MAP_CREDIT}, measured inside the map&apos;s outline of {location.name}
      </TabSource>
    </>
  );
}

/** The soils in the searched place, from the soil map, with how much of it each covers. */
export function PlaceSoilTypes({ location }: { location: LocationOption }) {
  const { data: soils, isPending, isError, isFetching, refetch } = usePlaceSoils(location);
  const label = formatLocationLabel(location);

  if (isPending) {
    return <TabLoading>Loading the soils of {label}…</TabLoading>;
  }
  if (isError) {
    return (
      <TabError onRetry={() => void refetch()} isRetrying={isFetching}>
        Couldn&apos;t load the soil data for {label}.
      </TabError>
    );
  }
  if (!soils) {
    return (
      <TabNote>
        No soil data for {label}: the map has no outline of it to measure its
        soils in.
      </TabNote>
    );
  }
  return <SoilDetails soils={soils} location={location} />;
}
