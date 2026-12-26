"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LngLatBounds, Marker, Popup, type MapLibreMap } from "maplibre-gl";
import { CircleAlert, Crosshair, LoaderCircle, Map as MapIcon, MapPin } from "lucide-react";
import EpicenterEstimateResult from "@/components/features/epicenterEstimateResult";
import { QuakeHeading } from "@/components/features/intensityReportPanel";
import {
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/components/shared/formControls";
import { PeisChip } from "@/components/features/quakeList";
import { SectionBar, type PanelCloseAction } from "@/components/shared/sectionBar";
import { useEpicenterEstimate } from "@/lib/hooks/use-epicenter-estimate";
import { cn } from "@/lib/utils";
import {
  countDistinctReportingLocations,
  estimationIntensity,
  groupIntensityObservations,
  intensityLevel,
  observationCoordinateKey,
  observationCoordinates,
} from "@/lib/maps/intensity-observations";
import type { EarthquakeReportSummary, EpicenterCoordinates, IntensityObservation } from "@/lib/types/earthquake-report";

type IntensityMapExplorerProps = {
  map: MapLibreMap;
  report: EarthquakeReportSummary;
  observations: IntensityObservation[];
  startEstimation?: boolean;
  /** Back to the quake's report, with the map as it was before exploring. */
  onBack: React.MouseEventHandler<HTMLButtonElement>;
  /** Tucks the whole panel away, from the bar's right end. */
  close?: PanelCloseAction;
};

/** An intensity to show or estimate from: a card holding a checkbox or radio, ticked or not. */
const CHOICE_CARD =
  "flex h-10 cursor-pointer items-center gap-2 rounded-md border border-pagsubay-slate-300 bg-white px-2.5 transition-colors duration-150 hover:bg-pagsubay-slate-50 has-checked:border-pagsubay-sky-700 has-checked:bg-pagsubay-sky-50 has-checked:hover:bg-pagsubay-sky-100 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pagsubay-sky-600 motion-reduce:transition-none";
const CHOICE_INPUT = "size-4 shrink-0 cursor-pointer accent-pagsubay-sky-700 focus-visible:outline-none";
const TEXT_BUTTON =
  "h-8 rounded-md px-2 text-xs font-semibold text-pagsubay-sky-700 transition-colors duration-150 hover:bg-pagsubay-sky-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pagsubay-sky-600 disabled:cursor-default disabled:bg-transparent disabled:text-pagsubay-slate-500 motion-reduce:transition-none";
const EMPTY_NOTE =
  "rounded-md border border-dashed border-pagsubay-slate-300 px-3 py-3 text-xs leading-relaxed text-pagsubay-slate-600";

/** How many of the reports listed have a pin: "On the map: 5 of 6 reports. 1 has no valid coordinates." */
function describeMappedReports(mapped: number, listed: number) {
  if (listed === 0) return "No intensity selected.";
  const missing = listed - mapped;
  return [
    `On the map: ${mapped} of ${listed} report${listed === 1 ? "" : "s"}.`,
    missing > 0 ? `${missing} ${missing === 1 ? "has" : "have"} no valid coordinates.` : "",
  ].filter(Boolean).join(" ");
}

function intensityLabel(observation: IntensityObservation) {
  const { label } = intensityLevel(observation.reportedIntensity);
  return label === "Unknown"
    ? String(observation.reportedIntensity ?? "").trim() || "Unknown intensity"
    : `Intensity ${label}`;
}

function createObservationMarker(observation: IntensityObservation, onSelect: () => void, outlier: boolean) {
  const coordinates = observationCoordinates(observation);
  if (!coordinates) return null;

  const { label, color } = intensityLevel(observation.reportedIntensity);
  const element = document.createElement("button");
  element.type = "button";
  element.className = `flex w-9 cursor-pointer flex-col items-center ${color} focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-pagsubay-sky-600`;
  element.setAttribute("aria-label", `${observation.location ?? "Unknown place"}, ${intensityLabel(observation)}${outlier ? ", outlier" : ""}`);
  const pin = document.createElement("span");
  pin.className = `grid size-9 place-items-center rounded-full bg-current shadow-md ${outlier ? "outline-2 outline-dashed outline-purple-800" : ""}`;
  const text = document.createElement("span");
  text.className = "pointer-events-none text-sm leading-none font-normal text-black";
  text.textContent = label === "Unknown" ? "?" : label;
  pin.append(text);
  const tip = document.createElement("span");
  tip.className = "-mt-1.5 h-3 w-4 bg-current [clip-path:polygon(0_0,100%_0,50%_100%)]";
  element.append(pin, tip);
  if (outlier) {
    const badge = document.createElement("span");
    badge.className = "absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-purple-800 text-[10px] font-bold text-white";
    badge.textContent = "!";
    element.append(badge);
  }
  element.addEventListener("click", (event) => {
    event.stopPropagation();
    onSelect();
  });
  return new Marker({ element, anchor: "bottom" }).setLngLat(coordinates);
}

function createObservationPopup(observations: IntensityObservation[], outlierKeys: Set<string | null>) {
  const content = document.createElement("div");
  content.className = "flex max-h-60 flex-col gap-2 overflow-y-auto pr-2";
  for (const observation of observations) {
    const row = document.createElement("div");
    const title = document.createElement("p");
    title.className = "text-sm font-semibold text-pagsubay-slate-800";
    title.textContent = observation.location ?? "Unknown place";
    const intensity = document.createElement("p");
    intensity.className = "flex items-center gap-1.5 text-xs font-normal text-pagsubay-slate-800";
    const swatch = document.createElement("span");
    swatch.className = `size-3 shrink-0 rounded-full bg-current shadow-sm ${intensityLevel(observation.reportedIntensity).color}`;
    swatch.setAttribute("aria-hidden", "true");
    intensity.append(swatch, intensityLabel(observation));
    row.append(title, intensity);
    if (outlierKeys.has(observationCoordinateKey(observation))) {
      const outlier = document.createElement("p");
      outlier.className = "text-xs font-semibold text-purple-800";
      outlier.textContent = "Outlier reporting location";
      row.append(outlier);
    }
    content.append(row);
  }
  return content;
}

function isMappableEstimate(center: EpicenterCoordinates | null | undefined): center is EpicenterCoordinates {
  return !!center && Number.isFinite(center.h) && Number.isFinite(center.k) &&
    Math.abs(center.h) <= 90 && Math.abs(center.k) <= 180;
}

function estimateCoordinates(center: EpicenterCoordinates): [number, number] {
  return [center.k, center.h];
}

function createEstimateMarker(center: EpicenterCoordinates, recalculated: boolean) {
  const element = document.createElement("button");
  const title = recalculated ? "Recalculated epicenter" : "Initial estimated epicenter";
  element.type = "button";
  element.setAttribute("aria-label", `${title}, latitude ${center.h}, longitude ${center.k}`);
  element.className = "grid cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-pagsubay-sky-600";
  const symbol = document.createElement("span");
  symbol.className = recalculated
    ? "size-7 rotate-45 border-[3px] border-pagsubay-sky-700 bg-transparent shadow-sm"
    : "size-12 rounded-full border-[3px] border-purple-700 bg-transparent shadow-sm";
  element.append(symbol);
  const popup = document.createElement("div");
  popup.className = "text-xs text-pagsubay-slate-800";
  const heading = document.createElement("p");
  heading.className = "font-semibold";
  heading.textContent = title;
  popup.append(heading, `Latitude ${center.h.toFixed(5)}°, longitude ${center.k.toFixed(5)}°`);
  return new Marker({ element, anchor: "center" })
    .setLngLat(estimateCoordinates(center))
    .setPopup(new Popup({ offset: 25 }).setDOMContent(popup));
}

export default function IntensityMapExplorer({
  map,
  report,
  observations,
  startEstimation = false,
  onBack,
  close: closePanel,
}: IntensityMapExplorerProps) {
  const groups = useMemo(() => groupIntensityObservations(observations), [observations]);
  const [selectedLevels, setSelectedLevels] = useState(() => new Set(groups.map((group) => group.label)));
  const [estimating, setEstimating] = useState(startEstimation);
  const [selectedIntensity, setSelectedIntensity] = useState<number | null>(null);
  const { result, isCalculating, error, calculate, close } = useEpicenterEstimate();
  const estimateGroups = useMemo(() => groupIntensityObservations(
    observations.filter((observation) => estimationIntensity(observation.reportedIntensity) >= 5),
  ).map((group) => ({
    ...group,
    intensity: estimationIntensity(group.observations[0].reportedIntensity),
    distinctLocations: countDistinctReportingLocations(group.observations),
  })), [observations]);
  const selectedGroup = estimateGroups.find((group) => group.intensity === selectedIntensity);
  const visibleGroups = useMemo(
    () => estimating ? (selectedGroup ? [selectedGroup] : []) : groups.filter((group) => selectedLevels.has(group.label)),
    [estimating, selectedGroup, groups, selectedLevels],
  );
  const visibleObservations = useMemo(
    () => visibleGroups.flatMap((group) => group.observations),
    [visibleGroups],
  );
  const mappedCount = visibleObservations.filter((observation) => observationCoordinates(observation)).length;
  const outlierKeys = useMemo(() => {
    const ids = new Set(result?.calculation.outlier_stations ?? []);
    return new Set(visibleObservations.filter((observation) => ids.has(observation.id)).map(observationCoordinateKey));
  }, [result, visibleObservations]);
  const initial = result?.calculation.initial_epicenter;
  const recalculated = result?.calculation.recalculated_epicenter;
  const popupRef = useRef<Popup | null>(null);

  const openObservation = useCallback((observation: IntensityObservation, centerMap = false) => {
    const coordinates = observationCoordinates(observation);
    if (!coordinates) return;
    // If several reports share the same coordinates, each is still accessible
    // from this pin's popup and from its own row in the grouped list.
    const colocated = visibleObservations.filter((other) => {
      const point = observationCoordinates(other);
      return point?.[0] === coordinates[0] && point?.[1] === coordinates[1];
    });
    popupRef.current?.remove();
    popupRef.current = new Popup({ offset: 30, maxWidth: "270px" })
      .setLngLat(coordinates)
      .setDOMContent(createObservationPopup(colocated, outlierKeys))
      .addTo(map);
    if (centerMap) map.easeTo({ center: coordinates, duration: 350 });
  }, [map, visibleObservations, outlierKeys]);

  const fittedObservations = estimating ? visibleObservations : observations;

  useEffect(() => {
    const bounds = new LngLatBounds([report.longitude, report.latitude], [report.longitude, report.latitude]);
    for (const observation of fittedObservations) {
      const coordinates = observationCoordinates(observation);
      if (coordinates) bounds.extend(coordinates);
    }
    if (isMappableEstimate(initial)) bounds.extend(estimateCoordinates(initial));
    if (isMappableEstimate(recalculated)) bounds.extend(estimateCoordinates(recalculated));
    map.resize();
    const container = map.getContainer();
    const { clientWidth, clientHeight } = container;
    // The map's credit runs along the bottom. The published epicenter is often
    // the southernmost point, so it is fitted clear of the credit.
    const credit =
      container.querySelector<HTMLElement>(".maplibregl-ctrl-bottom-right")?.offsetHeight ?? 0;
    const padding = clientWidth > 150 && clientHeight > 160 + credit
      ? { top: 80, right: 48, bottom: credit + 40, left: 48 }
      : 20;
    map.fitBounds(bounds, { padding, maxZoom: 11, duration: 700 });
  }, [map, report, fittedObservations, initial, recalculated]);

  useEffect(() => {
    const markers = visibleObservations.flatMap((observation) => {
      const marker = createObservationMarker(observation, () => openObservation(observation), outlierKeys.has(observationCoordinateKey(observation)));
      return marker ? [marker.addTo(map)] : [];
    });
    return () => {
      popupRef.current?.remove();
      popupRef.current = null;
      markers.forEach((marker) => marker.remove());
    };
  }, [map, visibleObservations, openObservation, outlierKeys]);

  useEffect(() => {
    const markers: Marker[] = [];
    if (isMappableEstimate(initial)) markers.push(createEstimateMarker(initial, false).addTo(map));
    if (isMappableEstimate(recalculated)) markers.push(createEstimateMarker(recalculated, true).addTo(map));
    return () => markers.forEach((marker) => marker.remove());
  }, [map, initial, recalculated]);

  const allLevelsShown = groups.every((group) => selectedLevels.has(group.label));
  const noLevelShown = !groups.some((group) => selectedLevels.has(group.label));
  const nothingToSelect = estimating ? estimateGroups.length === 0 : groups.length === 0;

  return (
    <aside
      aria-labelledby="explorer-title"
      className="size-full overflow-y-auto bg-white lg:flex lg:flex-col lg:overflow-y-hidden"
    >
      {/* Stays in view on a desktop while the lists scroll beneath it. */}
      <div className="lg:shrink-0 lg:border-b lg:border-pagsubay-slate-200">
        <SectionBar
          id="explorer-title"
          back={{ label: "Back to the report", onClick: onBack }}
          close={closePanel}
        >
          {estimating ? "Epicenter estimate" : "Intensity map"}
        </SectionBar>
        <div className="flex flex-col gap-3 px-3 pb-3 pt-3">
          <QuakeHeading report={report} />
          <p className="flex items-center gap-2 text-xs text-pagsubay-slate-600">
            <span className="size-3 shrink-0 rounded-full bg-pagsubay-red-600 shadow-sm ring-2 ring-white" aria-hidden="true" />
            On the map: the published epicenter
          </p>
          <button
            type="button"
            onClick={() => {
              close();
              setEstimating(!estimating);
            }}
            className={secondaryButtonClassName}
          >
            {estimating ? (
              <MapIcon className="size-4" aria-hidden="true" />
            ) : (
              <Crosshair className="size-4" aria-hidden="true" />
            )}
            {estimating ? "Explore all intensities" : "Estimate epicenter"}
          </button>
        </div>
      </div>

      <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        {estimating ? (
          <>
            <div className="flex flex-col gap-3 px-3 pb-4 pt-3">
              <div>
                <h3 className="text-xs font-semibold text-pagsubay-slate-700">Reported intensity</h3>
                <p className="mt-1 text-xs leading-relaxed text-pagsubay-slate-600">
                  Select one PEIS intensity from V to X. Counts show distinct locations
                  with coordinates; an estimate needs at least 3.
                </p>
              </div>
              {estimateGroups.length === 0 ? (
                <p className={EMPTY_NOTE}>
                  No intensities from V to X were reported for this earthquake, so its
                  epicenter can&apos;t be estimated.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Estimation intensity">
                  {estimateGroups.map((group) => (
                    <label key={group.label} className={CHOICE_CARD}>
                      <input
                        type="radio"
                        name="estimation-intensity"
                        checked={selectedIntensity === group.intensity}
                        aria-label={`Intensity ${group.label}, ${group.distinctLocations} distinct ${group.distinctLocations === 1 ? "location" : "locations"}`}
                        className={CHOICE_INPUT}
                        onChange={() => {
                          close();
                          setSelectedIntensity(group.intensity);
                        }}
                      />
                      <PeisChip value={group.label} />
                      <span className="ml-auto text-xs tabular-nums text-pagsubay-slate-600">
                        {group.distinctLocations} {group.distinctLocations === 1 ? "location" : "locations"}
                      </span>
                    </label>
                  ))}
                </div>
              )}
              {selectedGroup && (
                <p className="text-xs text-pagsubay-slate-600" aria-live="polite">
                  {selectedGroup.distinctLocations} distinct{" "}
                  {selectedGroup.distinctLocations === 1 ? "location" : "locations"} with
                  coordinates. {selectedGroup.distinctLocations < 3 && "At least 3 are required."}
                </p>
              )}
              <button
                type="button"
                disabled={!selectedGroup || selectedGroup.distinctLocations < 3 || isCalculating}
                onClick={() => {
                  if (selectedGroup && selectedGroup.distinctLocations >= 3) {
                    void calculate(report.id, selectedGroup.intensity);
                  }
                }}
                className={cn(primaryButtonClassName, "w-full")}
                aria-busy={isCalculating}
              >
                {isCalculating ? (
                  <LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" />
                ) : (
                  <Crosshair className="size-4" aria-hidden="true" />
                )}
                {isCalculating ? "Calculating…" : "Estimate epicenter"}
              </button>
              {/* Always present, so that a screen reader hears when the estimate is ready. */}
              <p role="status" className={isCalculating ? "text-xs text-pagsubay-slate-600" : "sr-only"}>
                {isCalculating
                  ? "Calculating epicenter and generating report…"
                  : result
                    ? "The estimate is ready. Its result is below."
                    : ""}
              </p>
              {error && (
                <p role="alert" className="flex items-start gap-2 text-sm text-pagsubay-red-700">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}
            </div>
            {result && (
              <EpicenterEstimateResult
                result={result}
                onClose={close}
                legend={{
                  initial: isMappableEstimate(initial),
                  recalculated: isMappableEstimate(recalculated),
                  outliers: outlierKeys.size > 0,
                }}
                outOfRange={!isMappableEstimate(initial) || (!!recalculated && !isMappableEstimate(recalculated))}
              />
            )}
          </>
        ) : (
          <div className="flex flex-col gap-2.5 px-3 pb-4 pt-3">
            <div className="flex min-h-8 items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-pagsubay-slate-700">PEIS intensity</h3>
              {groups.length > 0 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={allLevelsShown}
                    className={TEXT_BUTTON}
                    onClick={() => setSelectedLevels(new Set(groups.map((group) => group.label)))}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    disabled={noLevelShown}
                    className={TEXT_BUTTON}
                    onClick={() => setSelectedLevels(new Set())}
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
            {groups.length === 0 ? (
              <p className={EMPTY_NOTE}>No intensities were reported for this earthquake.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Filter reported intensities">
                {groups.map((group) => (
                  <label key={group.label} className={CHOICE_CARD}>
                    <input
                      type="checkbox"
                      checked={selectedLevels.has(group.label)}
                      aria-label={`${group.label === "Unknown" ? "Unclassified intensity" : `Intensity ${group.label}`}, ${group.observations.length} ${group.observations.length === 1 ? "report" : "reports"}`}
                      className={CHOICE_INPUT}
                      onChange={(event) => {
                        const checked = event.currentTarget.checked;
                        setSelectedLevels((previous) => {
                          const next = new Set(previous);
                          if (checked) next.add(group.label);
                          else next.delete(group.label);
                          return next;
                        });
                      }}
                    />
                    <PeisChip value={group.label} />
                    <span className="ml-auto text-sm tabular-nums text-pagsubay-slate-700">
                      {group.observations.length}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        <section aria-labelledby="explorer-locations">
          <SectionBar id="explorer-locations">Reported locations</SectionBar>
          <p className="px-3 pt-3 text-xs text-pagsubay-slate-600" aria-live="polite">
            {describeMappedReports(mappedCount, visibleObservations.length)}
          </p>

          {visibleGroups.length === 0 ? (
            <p className={cn(EMPTY_NOTE, "mx-3 mb-4 mt-3")}>
              {nothingToSelect
                ? "No reported locations to show."
                : "Select an intensity above to show its reported locations."}
            </p>
          ) : (
            <div className="pb-3">
              {visibleGroups.map((group) => (
                <section key={group.label} className="pt-2">
                  <h3 className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-pagsubay-slate-700">
                    <span aria-hidden="true" className="flex">
                      <PeisChip value={group.label} />
                    </span>
                    <span>
                      {group.label === "Unknown" ? "Unclassified intensity" : `Intensity ${group.label}`}{" "}
                      <span className="font-normal tabular-nums text-pagsubay-slate-600">
                        ({group.observations.length})
                      </span>
                    </span>
                  </h3>
                  <ul className="divide-y divide-pagsubay-slate-100 border-y border-pagsubay-slate-100">
                    {group.observations.map((observation) => {
                      const coordinates = observationCoordinates(observation);
                      return (
                        <li key={observation.id}>
                          <button
                            type="button"
                            disabled={!coordinates}
                            onClick={() => openObservation(observation, true)}
                            className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors duration-150 hover:bg-pagsubay-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pagsubay-sky-600 disabled:cursor-default disabled:hover:bg-transparent motion-reduce:transition-none"
                          >
                            <span className="min-w-0 flex-1">
                              {coordinates && <span className="sr-only">Show on the map: </span>}
                              <span className="block text-sm text-pagsubay-slate-900 wrap-break-word">
                                {observation.location ?? "Unknown place"}
                              </span>
                              {group.label === "Unknown" && (
                                <span className="block text-xs text-pagsubay-slate-600">
                                  {intensityLabel(observation)}
                                </span>
                              )}
                              {outlierKeys.has(observationCoordinateKey(observation)) && (
                                <span className="block text-xs font-semibold text-purple-800">Outlier</span>
                              )}
                            </span>
                            {coordinates ? (
                              <MapPin className="size-4 shrink-0 text-pagsubay-slate-500" aria-hidden="true" />
                            ) : (
                              <span className="shrink-0 text-xs text-pagsubay-slate-500">No coordinates</span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
