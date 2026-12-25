"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LngLatBounds, Marker, Popup, type MapLibreMap } from "maplibre-gl";
import { Crosshair, LoaderCircle, MapPin } from "lucide-react";
import EpicenterEstimateResult from "@/components/features/epicenterEstimateResult";
import { useEpicenterEstimate } from "@/lib/hooks/use-epicenter-estimate";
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
};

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

export default function IntensityMapExplorer({ map, report, observations, startEstimation = false }: IntensityMapExplorerProps) {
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
    const { clientWidth, clientHeight } = map.getContainer();
    const padding = clientWidth > 150 && clientHeight > 180
      ? { top: 80, right: 48, bottom: 48, left: 48 }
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

  return (
    <aside aria-label={estimating ? "Epicenter estimation" : "Intensity map filters"} className="flex size-full min-h-0 flex-col bg-pagsubay-slate-100">
      <div className="shrink-0 border-b border-pagsubay-slate-300 px-5 py-4">
        <h2 className="text-base font-bold text-pagsubay-slate-800">{estimating ? "Epicenter Estimation" : "Intensity Map"}</h2>
        <p className="mt-1 text-xs font-medium text-pagsubay-slate-600">
          M {report.magnitude.toFixed(1)} · {report.location}
        </p>
        <button
          type="button"
          onClick={() => {
            close();
            setEstimating(!estimating);
          }}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-pagsubay-sky-700 hover:underline"
        >
          <Crosshair className="size-4" /> {estimating ? "Explore all intensities" : "Estimate epicenter"}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {estimating ? (
          <div>
            <h3 className="text-sm font-semibold text-pagsubay-slate-800">Reported intensity</h3>
            <p className="mt-1 text-xs text-pagsubay-slate-600">Select one PEIS intensity from V to X. Counts show distinct locations with coordinates.</p>
            {estimateGroups.length === 0 ? (
              <p className="mt-3 text-xs text-pagsubay-slate-600">No intensities from V to X were reported for this earthquake.</p>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Estimation intensity">
                {estimateGroups.map((group) => (
                  <label key={group.label} className="flex cursor-pointer items-center gap-2 rounded-md border border-pagsubay-slate-200 bg-white px-2 py-2 text-xs text-pagsubay-slate-800">
                    <input
                      type="radio"
                      name="estimation-intensity"
                      checked={selectedIntensity === group.intensity}
                      aria-label={`Intensity ${group.label}, ${group.distinctLocations} distinct locations`}
                      className="size-4 shrink-0 accent-pagsubay-sky-600"
                      onChange={() => {
                        close();
                        setSelectedIntensity(group.intensity);
                      }}
                    />
                    <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full bg-current shadow-sm ${group.color}`}>
                      <span className="text-slate-950">{group.label}</span>
                    </span>
                    <span className="ml-auto text-pagsubay-slate-500">{group.distinctLocations}</span>
                  </label>
                ))}
              </div>
            )}
            {selectedGroup && (
              <p className="mt-3 text-xs text-pagsubay-slate-600" aria-live="polite">
                {selectedGroup.distinctLocations} distinct locations with coordinates. {selectedGroup.distinctLocations < 3 && "At least 3 are required."}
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
              className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-md bg-pagsubay-sky-600 px-3 text-sm font-semibold text-white hover:bg-pagsubay-sky-700 disabled:opacity-50"
              aria-busy={isCalculating}
            >
              {isCalculating ? <LoaderCircle className="size-4 animate-spin" /> : <Crosshair className="size-4" />}
              {isCalculating ? "Calculating…" : "Estimate epicenter"}
            </button>
            {isCalculating && <p role="status" className="mt-2 text-xs text-pagsubay-slate-600">Calculating epicenter and generating report…</p>}
            {error && <p role="alert" className="mt-2 text-xs text-pagsubay-red-700">{error}</p>}
            {result && (
              <>
                <div className="mt-4 grid gap-2 rounded-md bg-white p-3 text-xs text-pagsubay-slate-700" aria-label="Map legend">
                  <span className="flex items-center gap-2">
                    <span className="size-3 rounded-full bg-pagsubay-red-600" /> Published epicenter
                  </span>
                  {isMappableEstimate(initial) && (
                    <span className="flex items-center gap-2">
                      <span className="size-3 rounded-full border-2 border-purple-700" /> Initial estimate
                    </span>
                  )}
                  {isMappableEstimate(recalculated) && (
                    <span className="flex items-center gap-2">
                      <span className="size-3 rotate-45 border-2 border-pagsubay-sky-700" /> Recalculated estimate
                    </span>
                  )}
                  {outlierKeys.size > 0 && (
                    <span className="flex items-center gap-2">
                      <span className="grid size-3 place-items-center rounded-full bg-purple-800 text-[9px] text-white">!</span> Outlier location
                    </span>
                  )}
                </div>
                {(!isMappableEstimate(initial) || (recalculated && !isMappableEstimate(recalculated))) && (
                  <p className="mt-2 text-xs text-pagsubay-red-700">An estimate has coordinates outside the geographic range and cannot be displayed on the map.</p>
                )}
                <EpicenterEstimateResult result={result} onClose={close} />
              </>
            )}
          </div>
        ) : <>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-pagsubay-slate-800">PEIS intensity</h3>
          <div className="flex items-center gap-2 text-xs font-semibold text-pagsubay-sky-700">
            <button type="button" className="hover:underline" onClick={() => setSelectedLevels(new Set(groups.map((group) => group.label)))}>All</button>
            <button type="button" className="hover:underline" onClick={() => setSelectedLevels(new Set())}>Clear</button>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Filter reported intensities">
          {groups.map((group) => (
            <label key={group.label} className="flex cursor-pointer items-center gap-2 rounded-md border border-pagsubay-slate-200 bg-white px-2 py-2 text-xs text-pagsubay-slate-800">
              <input
                type="checkbox"
                checked={selectedLevels.has(group.label)}
                aria-label={group.label === "Unknown" ? "Unclassified intensity" : `Intensity ${group.label}`}
                className="size-4 shrink-0 accent-pagsubay-sky-600"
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
              <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center rounded-full bg-current shadow-sm ${group.color}`}>
                <span className="font-normal text-slate-950">{group.label === "Unknown" ? "?" : group.label}</span>
              </span>
              {group.label === "Unknown" && <span className="min-w-0 truncate">Unknown</span>}
              <span className="ml-auto font-medium text-pagsubay-slate-500">{group.observations.length}</span>
            </label>
          ))}
        </div>
        </>}

        <div className="mt-5 border-t border-pagsubay-slate-200 pt-4">
          <h3 className="text-sm font-semibold text-pagsubay-slate-800">Reported locations</h3>
          <p className="mt-1 text-xs text-pagsubay-slate-600" aria-live="polite">
            {mappedCount} of {visibleObservations.length} visible reports on map
          </p>
          {visibleObservations.length > mappedCount && (
            <p className="mt-1 text-xs text-pagsubay-slate-600">{visibleObservations.length - mappedCount} without valid coordinates</p>
          )}
        </div>

        {visibleGroups.length === 0 ? (
          <p className="mt-4 text-sm text-pagsubay-slate-600">Select an intensity to show its reported locations.</p>
        ) : visibleGroups.map((group) => (
          <section key={group.label} className="mt-4">
            <h4 className="mb-1 flex items-center gap-1.5 text-xs font-bold text-pagsubay-slate-800">
              <span aria-hidden="true" className={`size-3 rounded-full bg-current shadow-sm ${group.color}`} />
              {group.label === "Unknown" ? "Unclassified intensity" : `Intensity ${group.label}`} ({group.observations.length})
            </h4>
            <ul className="divide-y divide-pagsubay-slate-200 overflow-hidden rounded-md bg-white">
              {group.observations.map((observation) => (
                <li key={observation.id}>
                  <button
                    type="button"
                    disabled={!observationCoordinates(observation)}
                    onClick={() => openObservation(observation, true)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-xs font-medium text-pagsubay-slate-800 hover:bg-pagsubay-slate-200 disabled:cursor-default disabled:hover:bg-white"
                  >
                    <span>{observation.location ?? "Unknown place"}{group.label === "Unknown" && <span className="block text-pagsubay-slate-500">{intensityLabel(observation)}</span>}{outlierKeys.has(observationCoordinateKey(observation)) && <span className="block text-purple-800">Outlier</span>}</span>
                    {observationCoordinates(observation) ? (
                      <MapPin className={`size-4 shrink-0 fill-current stroke-slate-700 ${group.color}`} aria-hidden="true" />
                    ) : (
                      <span className="shrink-0 text-[10px] text-pagsubay-slate-500">No coordinates</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </aside>
  );
}
