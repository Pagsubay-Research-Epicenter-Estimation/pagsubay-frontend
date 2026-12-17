"use client";

import { X } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlaceSoilTypes } from "@/components/features/placeSoilTypes";
import { usePlaceInfo } from "@/lib/queries/population-queries";
import { formatLocationLabel } from "@/lib/maps/location-search";
import type { LocationOption } from "@/lib/types/historical-catalog";
import type { PlaceInfo, PsgcPlace } from "@/lib/types/population";

export type PlaceInfoTab = "population" | "soil-types";

type PlaceInfoPanelProps = {
  /** The place searched for, then clicked on the map. */
  location: LocationOption;
  onClose: () => void;
  /** The tab it opens on: the one matching the map layer shown, say. */
  initialTab?: PlaceInfoTab;
};

const TAB_TRIGGER_CLASS =
  "h-full flex-none rounded-none border-0 px-0 text-xs font-semibold text-pagsubay-slate-600 hover:text-pagsubay-slate-900 data-[state=active]:text-pagsubay-sky-700 group-data-[orientation=horizontal]/tabs:after:-bottom-px after:bg-pagsubay-sky-700";

const LEVEL_NAMES: Record<string, string> = {
  Reg: "Region",
  Prov: "Province",
  City: "City",
  Mun: "Municipality",
  SubMun: "District",
  Bgy: "Barangay",
};

const CITY_CLASS_NAMES: Record<string, string> = {
  HUC: "Highly urbanized city",
  ICC: "Independent component city",
  CC: "Component city",
};

const countFormat = new Intl.NumberFormat("en-PH");

// Numbers in names in number order: Manila's "Barangay 2" before "Barangay 10".
const nameOrder = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

function formatCount(count: number | null | undefined) {
  return count == null ? "No figure" : countFormat.format(count);
}

/** What kind of place it is, e.g. "Highly urbanized city" or "Municipality". */
function describeKind(place: PsgcPlace) {
  return (
    (place.cityClass && CITY_CLASS_NAMES[place.cityClass]) ||
    LEVEL_NAMES[place.level] ||
    ""
  );
}

/** The heading of the places listed in it, e.g. "Barangays". */
function describePlaces(places: PsgcPlace[]) {
  const levels = new Set(places.map((place) => place.level));
  if (levels.has("Bgy")) return "Barangays";
  if (levels.has("Prov")) {
    if (levels.has("City")) return "Provinces and cities";
    return levels.size > 1 ? "Provinces and other areas" : "Provinces";
  }
  if (levels.has("City") && levels.has("Mun")) return "Cities and municipalities";
  return levels.has("City") ? "Cities" : "Municipalities";
}

/** The line under a listed place: a barangay's district and urban or rural, otherwise its kind. */
function describeListedPlace(place: PsgcPlace) {
  if (place.level === "Bgy") {
    return [place.district, place.urbanRural].filter(Boolean).join(" · ");
  }
  return describeKind(place);
}

function latestCount(place: PsgcPlace) {
  return place.population.at(-1)?.count ?? null;
}

function DetailMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-bold text-pagsubay-slate-800">{label}</p>
      <p className="text-xs text-pagsubay-slate-900">{value}</p>
    </div>
  );
}

function PlaceDetails({ info }: { info: PlaceInfo }) {
  const where = info.parents.map((parent) => parent.name).join(", ");
  const latestYear = info.population.at(-1)?.year;
  // The PSA lists places by code, which puts newer ones last; by name they
  // are easier to find.
  const places = [...info.places].sort((a, b) => nameOrder.compare(a.name, b.name));

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
        <div>
          <p className="text-base font-bold leading-snug text-pagsubay-slate-900">
            {info.name}
          </p>
          <p className="text-xs text-pagsubay-slate-600">
            {[describeKind(info), where].filter(Boolean).join(" · ")}
          </p>
        </div>

        {info.note ? (
          <p className="rounded-md border border-pagsubay-slate-300 bg-white px-3 py-2 text-xs leading-snug text-pagsubay-slate-700">
            {info.note}
          </p>
        ) : null}

        <div>
          <p className="text-xs font-bold text-pagsubay-slate-800">Population</p>
          <dl className="mt-1 flex flex-col gap-0.5 text-xs">
            {[...info.population].reverse().map(({ year, count }) => (
              <div key={year} className="flex justify-between gap-4">
                <dt className="text-pagsubay-slate-600">{year}</dt>
                <dd className="tabular-nums text-pagsubay-slate-900">
                  {formatCount(count)}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-4">
          <DetailMetric label="PSGC code" value={info.code} />
          {info.incomeClass ? (
            <DetailMetric label="Income class" value={info.incomeClass} />
          ) : null}
          {info.islandGroup ? (
            <DetailMetric label="Island group" value={info.islandGroup} />
          ) : null}
          {info.status === "Capital" ? (
            <DetailMetric label="Status" value="Provincial capital" />
          ) : null}
          {info.oldName ? (
            <DetailMetric label="Former name" value={info.oldName} />
          ) : null}
        </div>

        {places.length > 0 ? (
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-xs font-bold text-pagsubay-slate-800">
                {describePlaces(places)} ({places.length})
              </p>
              {latestYear ? (
                <p className="shrink-0 text-[10px] text-pagsubay-slate-600">
                  Population, {latestYear}
                </p>
              ) : null}
            </div>
            <ul className="mt-1 divide-y divide-pagsubay-slate-200 rounded-md border border-pagsubay-slate-300 bg-white">
              {places.map((place) => {
                const detail = describeListedPlace(place);
                return (
                  <li
                    key={place.code}
                    className="flex items-center justify-between gap-3 px-3 py-1.5"
                  >
                    <div className="min-w-0">
                      <p className="wrap-break-word text-xs text-pagsubay-slate-900">
                        {place.name}
                      </p>
                      {detail ? (
                        <p className="text-[10px] text-pagsubay-slate-600">{detail}</p>
                      ) : null}
                    </div>
                    <p className="shrink-0 text-xs tabular-nums text-pagsubay-slate-900">
                      {formatCount(latestCount(place))}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>

      <p className="shrink-0 border-t border-pagsubay-slate-300 px-5 py-3 text-[10px] text-pagsubay-slate-600">
        Source: Philippine Statistics Authority, PSGC {info.edition.replace("_", " ")}
      </p>
    </>
  );
}

/**
 * The PSA's data on the place: its census populations, details such as its
 * income class, and the places in it, down to barangays.
 */
function PlacePopulation({ location }: { location: LocationOption }) {
  const { data: info, isPending, isError, refetch } = usePlaceInfo(location);
  const label = formatLocationLabel(location);

  if (isPending) {
    return (
      <p className="flex flex-1 items-center justify-center gap-2 px-5 text-xs text-pagsubay-slate-600">
        <Spinner />
        Loading {label}…
      </p>
    );
  }
  if (isError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-5 text-center text-xs text-pagsubay-slate-700">
        <p>Couldn&apos;t load the PSA data for {label}.</p>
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
  if (!info) {
    return (
      <p className="flex flex-1 items-center px-5 text-center text-xs leading-snug text-pagsubay-slate-700">
        The PSA has no data for {label}. It lists regions, provinces, cities,
        municipalities and barangays, and this area is none of them.
      </p>
    );
  }
  return <PlaceDetails info={info} />;
}

/**
 * What is known about the searched place, one tab per source: the PSA's
 * population data, and the soils under it. A tab's data loads when it is
 * first opened.
 */
export default function PlaceInfoPanel({
  location,
  onClose,
  initialTab = "population",
}: PlaceInfoPanelProps) {
  return (
    <aside
      aria-label="Location details"
      className="flex h-full min-h-0 w-full flex-col bg-pagsubay-slate-100 lg:w-82.5"
    >
      <div className="flex h-15 shrink-0 items-center justify-between border-b border-pagsubay-slate-300 px-5">
        <h2 className="text-base font-bold text-pagsubay-slate-900">
          Location Details
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="flex size-8 items-center justify-center rounded-md border border-pagsubay-slate-300 bg-white text-pagsubay-slate-600 hover:bg-pagsubay-slate-100"
          aria-label="Close location details"
        >
          <X className="size-4" />
        </button>
      </div>

      <Tabs defaultValue={initialTab} className="min-h-0 flex-1 gap-0">
        <TabsList
          variant="line"
          className="w-full shrink-0 justify-start gap-5 rounded-none border-b border-pagsubay-slate-300 p-0 px-5 group-data-[orientation=horizontal]/tabs:h-10"
        >
          <TabsTrigger value="population" className={TAB_TRIGGER_CLASS}>
            Population
          </TabsTrigger>
          <TabsTrigger value="soil-types" className={TAB_TRIGGER_CLASS}>
            Soil types
          </TabsTrigger>
        </TabsList>
        <TabsContent value="population" className="flex min-h-0 flex-col">
          <PlacePopulation location={location} />
        </TabsContent>
        <TabsContent value="soil-types" className="flex min-h-0 flex-col">
          <PlaceSoilTypes location={location} />
        </TabsContent>
      </Tabs>
    </aside>
  );
}
