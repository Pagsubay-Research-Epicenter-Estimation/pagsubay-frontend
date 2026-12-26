"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  PlaceSoilTypes,
  TabError,
  TabLoading,
  TabNote,
  TabSource,
} from "@/components/features/placeSoilTypes";
import { SectionBar, type PanelCloseAction } from "@/components/shared/sectionBar";
import { usePlaceInfo } from "@/lib/queries/population-queries";
import { describeLocation, formatLocationLabel } from "@/lib/maps/location-search";
import type { LocationOption } from "@/lib/types/historical-catalog";
import type { PlaceInfo, PsgcPlace } from "@/lib/types/population";

export type PlaceInfoTab = "population" | "soil-types";

type PlaceInfoPanelProps = {
  /** The place searched for, then clicked on the map. */
  location: LocationOption;
  onClose: React.MouseEventHandler<HTMLButtonElement>;
  /** The tab it opens on: the one matching the map layer shown, say. */
  initialTab?: PlaceInfoTab;
  /** Tucks the whole panel away, from the bar's right end. */
  close?: PanelCloseAction;
};

/**
 * A tab: grey until chosen, then sky-700 with a bar beneath it, so the chosen
 * one shows by shape as well as colour.
 */
const TAB_TRIGGER_CLASS =
  "h-full flex-1 rounded-none border-0 px-3 text-sm font-semibold text-pagsubay-slate-600 transition-colors duration-150 hover:bg-pagsubay-slate-50 hover:text-pagsubay-slate-900 focus-visible:ring-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pagsubay-sky-600 data-[state=active]:text-pagsubay-sky-700 data-[state=active]:hover:text-pagsubay-sky-700 after:bg-pagsubay-sky-700 group-data-[orientation=horizontal]/tabs:after:-bottom-px group-data-[orientation=horizontal]/tabs:after:h-[3px] motion-reduce:transition-none motion-reduce:after:transition-none";

/** A tab's content: fills the panel on a desktop, where its list scrolls inside it. */
const TAB_CONTENT_CLASS =
  "flex flex-col focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pagsubay-sky-600 lg:min-h-0 lg:flex-1";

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

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-pagsubay-slate-600">{label}</dt>
      <dd className="mt-0.5 text-sm tabular-nums text-pagsubay-slate-900 wrap-break-word">{value}</dd>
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
      <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        <div className="flex flex-col gap-4 px-3 pb-4 pt-3">
          {/* The PSA's own name for it, which may differ from the map's. */}
          <div>
            <p className="text-sm font-semibold text-pagsubay-slate-900">{info.name}</p>
            <p className="mt-0.5 text-xs text-pagsubay-slate-600">
              {[describeKind(info), where].filter(Boolean).join(" · ")}
            </p>
          </div>

          {info.note ? (
            <p className="rounded-md border border-pagsubay-slate-200 bg-pagsubay-slate-50 px-3 py-2.5 text-xs leading-relaxed text-pagsubay-slate-700">
              {info.note}
            </p>
          ) : null}

          <div>
            <h3 className="text-xs font-semibold text-pagsubay-slate-700">Census population</h3>
            <dl className="mt-1 divide-y divide-pagsubay-slate-100 border-y border-pagsubay-slate-100">
              {[...info.population].reverse().map(({ year, count }) => (
                <div key={year} className="flex items-baseline justify-between gap-4 py-1.5">
                  <dt className="text-xs tabular-nums text-pagsubay-slate-600">{year}</dt>
                  <dd className="text-sm tabular-nums text-pagsubay-slate-900">
                    {formatCount(count)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            <Detail label="PSGC code" value={info.code} />
            {info.incomeClass ? (
              <Detail label="Income class" value={info.incomeClass} />
            ) : null}
            {info.islandGroup ? (
              <Detail label="Island group" value={info.islandGroup} />
            ) : null}
            {info.status === "Capital" ? (
              <Detail label="Status" value="Provincial capital" />
            ) : null}
            {info.oldName ? (
              <Detail label="Former name" value={info.oldName} />
            ) : null}
          </dl>
        </div>

        {places.length > 0 ? (
          <section aria-labelledby="place-places" className="pb-2">
            <SectionBar id="place-places">
              {describePlaces(places)} ({places.length})
            </SectionBar>
            <table className="mt-1 w-full">
              <thead>
                <tr className="text-xs text-pagsubay-slate-600">
                  <th scope="col" className="px-3 py-2 text-left font-semibold">Name</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">
                    {latestYear ? `Population, ${latestYear}` : "Population"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pagsubay-slate-100 border-y border-pagsubay-slate-100">
                {places.map((place) => {
                  const detail = describeListedPlace(place);
                  return (
                    <tr key={place.code}>
                      <th scope="row" className="px-3 py-2 text-left align-top font-normal">
                        <span className="block text-sm text-pagsubay-slate-900 wrap-break-word">
                          {place.name}
                        </span>
                        {detail ? (
                          <span className="block text-xs text-pagsubay-slate-600">{detail}</span>
                        ) : null}
                      </th>
                      <td className="px-3 py-2 text-right align-top text-sm tabular-nums text-pagsubay-slate-900">
                        {formatCount(latestCount(place))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ) : null}
      </div>

      <TabSource>
        Source: Philippine Statistics Authority, PSGC {info.edition.replace("_", " ")}
      </TabSource>
    </>
  );
}

/**
 * The PSA's data on the place: its census populations, details such as its
 * income class, and the places in it, down to barangays.
 */
function PlacePopulation({ location }: { location: LocationOption }) {
  const { data: info, isPending, isError, isFetching, refetch } = usePlaceInfo(location);
  const label = formatLocationLabel(location);

  if (isPending) {
    return <TabLoading>Loading {label}…</TabLoading>;
  }
  if (isError) {
    return (
      <TabError onRetry={() => void refetch()} isRetrying={isFetching}>
        Couldn&apos;t load the PSA data for {label}.
      </TabError>
    );
  }
  if (!info) {
    return (
      <TabNote>
        The PSA has no data for {label}. It lists regions, provinces, cities,
        municipalities and barangays, and this area is none of them.
      </TabNote>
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
  close,
}: PlaceInfoPanelProps) {
  return (
    <aside
      aria-labelledby="place-title"
      className="size-full overflow-y-auto bg-white lg:flex lg:flex-col lg:overflow-y-hidden"
    >
      <div className="lg:shrink-0">
        <SectionBar
          id="place-title"
          back={{ label: "Back to the list", onClick: onClose }}
          close={close}
        >
          Location details
        </SectionBar>
        <div className="px-3 pb-3 pt-3">
          <h3 className="text-base font-semibold leading-snug text-balance text-pagsubay-slate-900">
            {location.name}
          </h3>
          <p className="mt-0.5 text-xs text-pagsubay-slate-600">{describeLocation(location)}</p>
        </div>
      </div>

      <Tabs defaultValue={initialTab} className="gap-0 lg:min-h-0 lg:flex-1">
        {/* Stays in view while a phone scrolls the whole panel. */}
        <TabsList
          variant="line"
          className="sticky top-0 z-10 w-full shrink-0 gap-0 rounded-none border-b border-pagsubay-slate-200 bg-white p-0 px-3 group-data-[orientation=horizontal]/tabs:h-10"
        >
          <TabsTrigger value="population" className={TAB_TRIGGER_CLASS}>
            Population
          </TabsTrigger>
          <TabsTrigger value="soil-types" className={TAB_TRIGGER_CLASS}>
            Soil types
          </TabsTrigger>
        </TabsList>
        <TabsContent value="population" className={TAB_CONTENT_CLASS}>
          <PlacePopulation location={location} />
        </TabsContent>
        <TabsContent value="soil-types" className={TAB_CONTENT_CLASS}>
          <PlaceSoilTypes location={location} />
        </TabsContent>
      </Tabs>
    </aside>
  );
}
