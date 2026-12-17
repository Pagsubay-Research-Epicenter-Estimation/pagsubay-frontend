"use client";

import { Spinner } from "@/components/ui/spinner";
import { usePlaceSoils } from "@/lib/queries/soil-queries";
import { formatLocationLabel } from "@/lib/maps/location-search";
import {
  SOIL_GROUP_NAMES,
  SOIL_MAP_CLASSES,
  SOIL_MAP_CREDIT,
  soilMapClass,
} from "@/lib/maps/soil-types";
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

function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="size-2.5 shrink-0 rounded-[2px] ring-1 ring-black/10"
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
  const where = location.parents.map((parent) => parent.name).join(", ");

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
        <div>
          <p className="text-base font-bold leading-snug text-pagsubay-slate-900">
            {location.name}
          </p>
          <p className="text-xs text-pagsubay-slate-600">{where || "Region"}</p>
        </div>

        {soils.soils.length === 0 ? (
          <p className="rounded-md border border-pagsubay-slate-300 bg-white px-3 py-2 text-xs leading-snug text-pagsubay-slate-700">
            The soil map has no data for {location.name}.
          </p>
        ) : (
          <>
            <div>
              <p className="text-xs font-bold text-pagsubay-slate-800">Soil groups</p>
              {/* The same shares as the list below, as one bar. */}
              <div className="mt-1.5 flex h-2.5 gap-0.5 overflow-hidden rounded-sm" aria-hidden="true">
                {classes.map((mapClass) => (
                  <span key={mapClass.id} style={{ flexGrow: mapClass.percent, backgroundColor: mapClass.color }} />
                ))}
                {noSoilData > 0 ? (
                  <span className="bg-pagsubay-slate-200" style={{ flexGrow: noSoilData }} />
                ) : null}
              </div>
              <ul className="mt-2 flex flex-col gap-1 text-xs">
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
                <p className="text-xs font-bold text-pagsubay-slate-800">Landscape</p>
                <p className="text-xs text-pagsubay-slate-900">
                  {soils.zones
                    .map(({ zone, percent }) => `${zone} ${formatPercent(percent)}`)
                    .join(" · ")}
                </p>
              </div>
            ) : null}

            <div>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-xs font-bold text-pagsubay-slate-800">
                  Soil types ({soilCount})
                </p>
                <p className="shrink-0 text-[10px] text-pagsubay-slate-600">Share of area</p>
              </div>
              <ul className="mt-1 divide-y divide-pagsubay-slate-200 rounded-md border border-pagsubay-slate-300 bg-white">
                {soils.soils.map((soil) => (
                  <li key={soil.description} className="flex items-center gap-2.5 px-3 py-1.5">
                    <Swatch color={soilMapClass(soil.group).color} />
                    <div className="min-w-0 flex-1">
                      <p className="wrap-break-word text-xs text-pagsubay-slate-900">
                        {soil.description}
                      </p>
                      <p className="text-[10px] text-pagsubay-slate-600">
                        {[SOIL_GROUP_NAMES[soil.group], soil.zone].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <p className="shrink-0 text-xs tabular-nums text-pagsubay-slate-900">
                      {formatPercent(soil.percent)}
                    </p>
                  </li>
                ))}
                {soils.otherSoils ? (
                  <li className="flex items-center justify-between gap-3 px-3 py-1.5">
                    <p className="text-xs text-pagsubay-slate-600">
                      {soils.otherSoils.count} smaller{" "}
                      {soils.otherSoils.count === 1 ? "soil" : "soils"}
                    </p>
                    <p className="shrink-0 text-xs tabular-nums text-pagsubay-slate-600">
                      {formatPercent(soils.otherSoils.percent)}
                    </p>
                  </li>
                ) : null}
              </ul>
            </div>
          </>
        )}
      </div>

      <p className="shrink-0 border-t border-pagsubay-slate-300 px-5 py-3 text-[10px] text-pagsubay-slate-600">
        Source: {SOIL_MAP_CREDIT}, measured inside the map&apos;s outline of {location.name}
      </p>
    </>
  );
}

/** The soils in the searched place, from the soil map, with how much of it each covers. */
export function PlaceSoilTypes({ location }: { location: LocationOption }) {
  const { data: soils, isPending, isError, refetch } = usePlaceSoils(location);
  const label = formatLocationLabel(location);

  if (isPending) {
    return (
      <p className="flex flex-1 items-center justify-center gap-2 px-5 text-xs text-pagsubay-slate-600">
        <Spinner />
        Loading the soils of {label}…
      </p>
    );
  }
  if (isError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center text-xs text-pagsubay-slate-700">
        <p>Couldn&apos;t load the soil data for {label}.</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="h-8 rounded-md bg-pagsubay-sky-700 px-4 text-xs font-semibold text-white hover:bg-pagsubay-sky-800"
        >
          Try again
        </button>
      </div>
    );
  }
  if (!soils) {
    return (
      <p className="flex flex-1 items-center px-5 text-center text-xs leading-snug text-pagsubay-slate-700">
        No soil data for {label}: the map has no outline of it to measure its
        soils in.
      </p>
    );
  }
  return <SoilDetails soils={soils} location={location} />;
}
