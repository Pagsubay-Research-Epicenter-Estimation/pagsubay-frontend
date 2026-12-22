"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LngLatBounds, Marker, Popup, type MapLibreMap } from "maplibre-gl";
import { MapPin } from "lucide-react";
import {
  groupIntensityObservations,
  intensityLevel,
  observationCoordinates,
} from "@/lib/maps/intensity-observations";
import type { EarthquakeReportSummary, IntensityObservation } from "@/lib/types/earthquake-report";

type IntensityMapExplorerProps = {
  map: MapLibreMap;
  report: EarthquakeReportSummary;
  observations: IntensityObservation[];
};

function intensityLabel(observation: IntensityObservation) {
  const { label } = intensityLevel(observation.reportedIntensity);
  return label === "Unknown"
    ? String(observation.reportedIntensity ?? "").trim() || "Unknown intensity"
    : `Intensity ${label}`;
}

function createObservationMarker(observation: IntensityObservation, onSelect: () => void) {
  const coordinates = observationCoordinates(observation);
  if (!coordinates) return null;

  const { label, color } = intensityLevel(observation.reportedIntensity);
  const element = document.createElement("button");
  element.type = "button";
  element.className = `flex w-9 cursor-pointer flex-col items-center ${color} focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-pagsubay-sky-600`;
  element.setAttribute("aria-label", `${observation.location ?? "Unknown place"}, ${intensityLabel(observation)}`);
  const pin = document.createElement("span");
  pin.className = "grid size-9 place-items-center rounded-full bg-current shadow-md";
  const text = document.createElement("span");
  text.className = "pointer-events-none text-sm leading-none font-normal text-black";
  text.textContent = label === "Unknown" ? "?" : label;
  pin.append(text);
  const tip = document.createElement("span");
  tip.className = "-mt-1.5 h-3 w-4 bg-current [clip-path:polygon(0_0,100%_0,50%_100%)]";
  element.append(pin, tip);
  element.addEventListener("click", (event) => {
    event.stopPropagation();
    onSelect();
  });
  return new Marker({ element, anchor: "bottom" }).setLngLat(coordinates);
}

function createObservationPopup(observations: IntensityObservation[]) {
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
    content.append(row);
  }
  return content;
}

export default function IntensityMapExplorer({ map, report, observations }: IntensityMapExplorerProps) {
  const groups = useMemo(() => groupIntensityObservations(observations), [observations]);
  const [selectedLevels, setSelectedLevels] = useState(() => new Set(groups.map((group) => group.label)));
  const visibleGroups = useMemo(
    () => groups.filter((group) => selectedLevels.has(group.label)),
    [groups, selectedLevels],
  );
  const visibleObservations = useMemo(
    () => visibleGroups.flatMap((group) => group.observations),
    [visibleGroups],
  );
  const mappedCount = visibleObservations.filter((observation) => observationCoordinates(observation)).length;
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
      .setDOMContent(createObservationPopup(colocated))
      .addTo(map);
    if (centerMap) map.easeTo({ center: coordinates, duration: 350 });
  }, [map, visibleObservations]);

  useEffect(() => {
    const bounds = new LngLatBounds([report.longitude, report.latitude], [report.longitude, report.latitude]);
    for (const observation of observations) {
      const coordinates = observationCoordinates(observation);
      if (coordinates) bounds.extend(coordinates);
    }
    map.resize();
    const { clientWidth, clientHeight } = map.getContainer();
    const padding = clientWidth > 150 && clientHeight > 180
      ? { top: 80, right: 48, bottom: 48, left: 48 }
      : 20;
    map.fitBounds(bounds, { padding, maxZoom: 11, duration: 700 });
  }, [map, report, observations]);

  useEffect(() => {
    const markers = visibleObservations.flatMap((observation) => {
      const marker = createObservationMarker(observation, () => openObservation(observation));
      return marker ? [marker.addTo(map)] : [];
    });
    return () => {
      popupRef.current?.remove();
      popupRef.current = null;
      markers.forEach((marker) => marker.remove());
    };
  }, [map, visibleObservations, openObservation]);

  return (
    <aside aria-label="Intensity map filters" className="flex size-full min-h-0 flex-col bg-pagsubay-slate-100">
      <div className="shrink-0 border-b border-pagsubay-slate-300 px-5 py-4">
        <h2 className="text-base font-bold text-pagsubay-slate-800">Intensity Map</h2>
        <p className="mt-1 text-xs font-medium text-pagsubay-slate-600">
          M {report.magnitude.toFixed(1)} · {report.location}
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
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
                    <span>{observation.location ?? "Unknown place"}{group.label === "Unknown" && <span className="block text-pagsubay-slate-500">{intensityLabel(observation)}</span>}</span>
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
