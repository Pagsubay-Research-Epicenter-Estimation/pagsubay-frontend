"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  MapLibreMap,
  Marker,
  Popup,
  setWorkerUrl,
  type GeoJSONSource,
  type PointLike,
} from "maplibre-gl";
import type { FeatureCollection, GeoJsonProperties } from "geojson";
import { MapPin, LocateFixed } from "lucide-react";
import { toast } from "sonner";
import { RadiusDropdown } from "@/components/features/radiusdropdown";
import { LocationSearch } from "@/components/features/locationSearch";
import { MapControlField } from "@/components/features/mapControlField";
import { MapLayersControl } from "@/components/features/mapLayersControl";
import { MapLegend } from "@/components/features/mapLegend";
import IntensityReportPanel from "@/components/features/intensityReportPanel";
import PlaceInfoPanel from "@/components/features/placeInfoPanel";
import {
  DEFAULT_HISTORICAL_CATALOG_LOCATION,
  DEFAULT_HISTORICAL_CATALOG_RADIUS,
  HISTORICAL_CATALOG_MAPLIBRE as MAP_SETTINGS,
} from "@/lib/config/historical-catalog";
import { HISTORICAL_CATALOG_LOCATIONS } from "@/data/locations";
import { MOCK_EPICENTER_REPORTS } from "@/data/mock-epicenter-reports";
import { useLocationBoundary } from "@/lib/hooks/use-location-boundary";
import { metersFromRadius } from "@/lib/maps/radius";
import { getBounds, getInteriorPoint, radiusCircle } from "@/lib/maps/geometry";
import {
  ACTIVE_FAULTS_CLICK_LAYER,
  addActiveFaultLayers,
  describeFault,
} from "@/lib/maps/active-faults";
import {
  DEFAULT_VISIBLE_LAYERS,
  showMapLayers,
  toggleMapLayer,
  visibleAreaLayer,
  type MapLayerId,
} from "@/lib/maps/map-layers";
import {
  describePopulationArea,
  POPULATION_FILL_LAYER,
} from "@/lib/maps/population-density";
import { describeSoilArea, SOIL_TYPES_FILL_LAYER } from "@/lib/maps/soil-types";
import { formatLocationLabel } from "@/lib/maps/location-search";
import type {
  EpicenterReport,
  LocationOption,
} from "@/lib/types/historical-catalog";

const EMPTY: FeatureCollection = { type: "FeatureCollection", features: [] };

/** The searched place's highlight, which opens its details when clicked. */
const BOUNDARY_FILL_LAYER = "boundary-fill";

/** The population and soil maps, whose areas show a popup when clicked. */
const AREA_FILL_LAYERS = [POPULATION_FILL_LAYER, SOIL_TYPES_FILL_LAYER];

const INITIAL_RADIUS_METERS = metersFromRadius(
  DEFAULT_HISTORICAL_CATALOG_RADIUS.value,
  DEFAULT_HISTORICAL_CATALOG_RADIUS.unit,
);

const FIT_DURATION_MS = 700;
const RADIUS_ANIMATION_MS = 520;

// The OpenLayers map's pin, coloured by its button's text colour.
const PIN_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="white" stroke-width="1.8" aria-hidden="true" class="size-full"><path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7" fill="white" stroke="currentColor"/></svg>';

/**
 * A report's pin: a button, so it can be reached with the keyboard too.
 * aria-pressed marks the selected report, which is drawn bigger and darker.
 */
function createReportMarker(report: EpicenterReport, onSelect: () => void) {
  const element = document.createElement("button");
  element.type = "button";
  element.dataset.reportId = report.id;
  element.className =
    "block size-[34px] cursor-pointer text-[#fde047] aria-pressed:z-10 aria-pressed:size-[50px] aria-pressed:text-[#facc15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600";
  element.setAttribute("aria-label", `Report ${report.id}, ${report.location}`);
  element.setAttribute("aria-pressed", "false");
  element.innerHTML = PIN_SVG;
  element.addEventListener("click", onSelect);

  return new Marker({ element, anchor: "bottom" }).setLngLat([
    report.longitude,
    report.latitude,
  ]);
}

/**
 * Adds the searched location's highlight and the radius circle, both empty
 * for now, beneath the layer given.
 */
function addAreaLayers(map: MapLibreMap, beforeLayerId?: string) {
  map.addSource("boundary", { type: "geojson", data: EMPTY });
  map.addSource("radius", { type: "geojson", data: EMPTY });

  // pagsubay-sky-600 (#0284c7), as in the OpenLayers map.
  map.addLayer(
    {
      id: BOUNDARY_FILL_LAYER,
      type: "fill",
      source: "boundary",
      paint: { "fill-color": "#0284c7", "fill-opacity": 0.2 },
    },
    beforeLayerId,
  );
  // A white edge for the outline, shown over the population and soil colours.
  map.addLayer(
    {
      id: "boundary-casing",
      type: "line",
      source: "boundary",
      layout: { visibility: "none" },
      paint: { "line-color": "#ffffff", "line-width": 5 },
    },
    beforeLayerId,
  );
  map.addLayer(
    {
      id: "boundary-outline",
      type: "line",
      source: "boundary",
      paint: { "line-color": "#0284c7", "line-width": 2 },
    },
    beforeLayerId,
  );
  map.addLayer(
    {
      id: "radius-fill",
      type: "fill",
      source: "radius",
      paint: { "fill-color": "#0f172a", "fill-opacity": 0.18 },
    },
    beforeLayerId,
  );
  // Dashed, which only shows over the population and soil colours: there the
  // circle is drawn as this outline alone, so as not to darken them.
  map.addLayer(
    {
      id: "radius-outline",
      type: "line",
      source: "radius",
      paint: {
        "line-color": "#0f172a",
        "line-opacity": 0.08,
        "line-width": 1,
        "line-dasharray": [3, 2],
      },
    },
    beforeLayerId,
  );
}

/**
 * Restyles the searched place and the radius circle for the map under them.
 * Their tints would change the population and soil colours they cover,
 * making a place look denser or another soil, so over those the place is
 * drawn as a dark outline with a white edge, and the circle as a dashed line.
 */
function styleAreaLayers(map: MapLibreMap, overColouredAreas: boolean) {
  map.setPaintProperty(BOUNDARY_FILL_LAYER, "fill-opacity", overColouredAreas ? 0 : 0.2);
  map.setLayoutProperty("boundary-casing", "visibility", overColouredAreas ? "visible" : "none");
  map.setPaintProperty("boundary-outline", "line-color", overColouredAreas ? "#1e293b" : "#0284c7");
  map.setPaintProperty("radius-fill", "fill-opacity", overColouredAreas ? 0 : 0.18);
  map.setPaintProperty("radius-outline", "line-opacity", overColouredAreas ? 0.9 : 0.08);
  map.setPaintProperty("radius-outline", "line-width", overColouredAreas ? 1.5 : 1);
}

function drawRadiusCircle(
  map: MapLibreMap,
  center: [number, number],
  radiusMeters: number,
) {
  map
    .getSource<GeoJSONSource>("radius")
    ?.setData(radiusCircle(center, radiusMeters));
}

/**
 * The room to leave around a fitted area, starting below the title card and
 * controls drawn over the top of the map. MapLibre refuses to move at all
 * when the padding does not fit in the map, as on a narrow screen with a
 * side panel open, so fall back to a small one there.
 */
function fitPadding(map: MapLibreMap, controls: HTMLElement | null) {
  const { padding } = MAP_SETTINGS;
  const controlsBottom = controls ? controls.offsetTop + controls.offsetHeight : 0;
  const room = { ...padding, top: controlsBottom + padding.top };
  const { clientWidth, clientHeight } = map.getContainer();
  const fits =
    room.left + room.right < clientWidth &&
    room.top + room.bottom < clientHeight;
  return fits ? room : 20;
}

/** A popup's text: a clicked fault's name, say, then a line on how it moves. */
function createPopupContent({ title, details }: { title: string; details: string[] }) {
  const content = document.createElement("div");
  const heading = document.createElement("p");
  heading.className = "text-sm font-semibold text-pagsubay-slate-900";
  heading.textContent = title;
  content.append(heading);

  for (const line of details) {
    const detail = document.createElement("p");
    detail.className = "text-xs text-pagsubay-slate-600";
    detail.textContent = line;
    content.append(detail);
  }
  return content;
}

/** What the popup says about a clicked fault: its name and how it moves. */
function describeFaultForPopup(properties: GeoJsonProperties) {
  const { name, movement } = describeFault(properties);
  return { title: name, details: movement ? [`Movement: ${movement}`] : [] };
}

type HistoricalCatalogMapLibreProps = {
  /** Shown over the map's top-left corner, before the search controls. */
  header?: React.ReactNode;
};

export default function HistoricalCatalogMapLibre({
  header,
}: HistoricalCatalogMapLibreProps) {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  /** The title card and search controls drawn over the top of the map. */
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  /** Where the radius circle is drawn: inside the searched location. */
  const circleCenterRef = useRef<[number, number] | null>(null);
  /** The radius the circle has, or is animating towards. */
  const lastRadiusRef = useRef(INITIAL_RADIUS_METERS);
  /** The radius the circle is drawn at right now, mid-animation included. */
  const drawnRadiusRef = useRef(INITIAL_RADIUS_METERS);
  const radiusAnimationRef = useRef(0);
  /** The map, once its style has loaded and the layers above are added. */
  const [loadedMap, setLoadedMap] = useState<MapLibreMap | null>(null);
  const [selectedLocation, setSelectedLocation] =
    useState<LocationOption | null>(DEFAULT_HISTORICAL_CATALOG_LOCATION);
  const [radius, setRadius] = useState(DEFAULT_HISTORICAL_CATALOG_RADIUS);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  /** Whether the searched place's PSA details are shown, after a click on it. */
  const [isPlaceInfoOpen, setIsPlaceInfoOpen] = useState(false);
  /** The layers picked with the Layers button. */
  const [visibleLayers, setVisibleLayers] = useState<MapLayerId[]>(
    DEFAULT_VISIBLE_LAYERS,
  );
  const areaLayer = visibleAreaLayer(visibleLayers);
  const { boundary, status: boundaryStatus } =
    useLocationBoundary(selectedLocation);

  const radiusMeters = useMemo(
    () => metersFromRadius(radius.value, radius.unit),
    [radius],
  );
  const selectedReportIndex = MOCK_EPICENTER_REPORTS.findIndex(
    (report) => report.id === selectedReportId,
  );
  const selectedReport =
    selectedReportIndex >= 0
      ? MOCK_EPICENTER_REPORTS[selectedReportIndex]
      : null;

  const fitToCircle = useCallback(() => {
    const map = mapRef.current;
    const center = circleCenterRef.current;
    if (!map || !center) return;

    // Fit to the radius the circle is animating towards, not its current one.
    map.fitBounds(getBounds(radiusCircle(center, lastRadiusRef.current)), {
      padding: fitPadding(map, controlsRef.current),
      maxZoom: MAP_SETTINGS.circleMaxZoom,
      duration: FIT_DURATION_MS,
    });
  }, []);

  useEffect(() => {
    const container = mapElementRef.current;
    if (!container) return;

    // MapLibre draws the map with the help of a background worker script.
    // It looks for that file next to its own, which fails once Next.js has
    // bundled it. Written this way, Next.js copies the file into the build
    // and gives its address.
    setWorkerUrl(
      new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href,
    );

    const map = new MapLibreMap({
      container,
      style: MAP_SETTINGS.style,
      center: MAP_SETTINGS.center,
      zoom: MAP_SETTINGS.zoom,
      minZoom: MAP_SETTINGS.minZoom,
      maxZoom: MAP_SETTINGS.maxZoom,
      // The map stays flat and north-up, as the OpenLayers one does.
      maxPitch: 0,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      // OpenStreetMap's licence asks for its credit to be shown.
      attributionControl: { compact: true },
      // What screen readers call the map.
      locale: { "Map.Title": "Historical catalog map" },
    });
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();
    mapRef.current = map;

    // One side panel at a time: a report's replaces the place's details.
    const markers = MOCK_EPICENTER_REPORTS.map((report) =>
      createReportMarker(report, () => {
        setSelectedReportId(report.id);
        setIsPlaceInfoOpen(false);
      }).addTo(map),
    );

    map.on("load", () => {
      if (mapRef.current !== map) return;
      // All of these go beneath the map's labels, so that place names stay
      // readable, with the faults on top of the highlight and circle.
      const firstLabelLayer = map
        .getStyle()
        .layers.find((layer) => layer.type === "symbol")?.id;
      addAreaLayers(map, firstLabelLayer);
      addActiveFaultLayers(map, firstLabelLayer);
      setLoadedMap(map);
    });

    /** Features under the point that a click does something with. */
    const clickableFeaturesAt = (point: PointLike, layerIds: string[]) => {
      const layers = layerIds.filter((id) => map.getLayer(id));
      return layers.length > 0 ? map.queryRenderedFeatures(point, { layers }) : [];
    };

    // A pointer over what a click opens: a fault's name, a town's or soil's
    // popup, or the searched place's details. One check for all, so leaving
    // a fault that lies inside the place keeps the pointer. Layers hidden
    // with the Layers button are left out by MapLibre.
    map.on("mousemove", (event) => {
      const clickable = clickableFeaturesAt(event.point, [
        ACTIVE_FAULTS_CLICK_LAYER,
        BOUNDARY_FILL_LAYER,
        ...AREA_FILL_LAYERS,
      ]);
      map.getCanvas().style.cursor = clickable.length > 0 ? "pointer" : "";
    });

    // Closed by the click handler below, not by MapLibre: MapLibre would also
    // close it on the click meant to move it to another fault.
    const popup = new Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 8,
      maxWidth: "280px",
    });

    // Clicking a fault shows its name. Clicking elsewhere closes the report,
    // and shows what the population or soil map has there, if one is shown;
    // clicking the searched place, drawn as the highlight, also opens its
    // details. Clicks on pins reach the map too, and are left to the pins.
    map.on("click", (event) => {
      const target = event.originalEvent.target;
      if (target instanceof Element && target.closest(".maplibregl-marker")) {
        return;
      }

      const [fault] = clickableFeaturesAt(event.point, [
        ACTIVE_FAULTS_CLICK_LAYER,
      ]);
      if (fault) {
        popup
          .setLngLat(event.lngLat)
          .setDOMContent(createPopupContent(describeFaultForPopup(fault.properties)))
          .addTo(map);
        return;
      }

      setSelectedReportId(null);
      setIsPlaceInfoOpen(
        clickableFeaturesAt(event.point, [BOUNDARY_FILL_LAYER]).length > 0,
      );

      const [area] = clickableFeaturesAt(event.point, AREA_FILL_LAYERS);
      if (!area) {
        popup.remove();
        return;
      }
      const describeArea =
        area.layer.id === SOIL_TYPES_FILL_LAYER
          ? describeSoilArea
          : describePopulationArea;
      popup
        .setLngLat(event.lngLat)
        .setDOMContent(createPopupContent(describeArea(area.properties)))
        .addTo(map);
    });

    return () => {
      cancelAnimationFrame(radiusAnimationRef.current);
      popup.remove();
      markers.forEach((marker) => marker.remove());
      map.remove();
      mapRef.current = null;
      setLoadedMap(null);
    };
  }, []);

  // The layers picked, the population and soil maps beneath the searched
  // place, the radius circle and the faults.
  useEffect(() => {
    if (!loadedMap) return;
    showMapLayers(loadedMap, visibleLayers, BOUNDARY_FILL_LAYER);
  }, [loadedMap, visibleLayers]);

  useEffect(() => {
    if (!loadedMap) return;
    styleAreaLayers(loadedMap, areaLayer !== null);
  }, [loadedMap, areaLayer]);

  useEffect(() => {
    if (!loadedMap) return;

    loadedMap.getSource<GeoJSONSource>("boundary")?.setData(boundary ?? EMPTY);
    if (!boundary) return;

    circleCenterRef.current = getInteriorPoint(boundary);
    drawRadiusCircle(loadedMap, circleCenterRef.current, drawnRadiusRef.current);
    loadedMap.fitBounds(getBounds(boundary), {
      padding: fitPadding(loadedMap, controlsRef.current),
      maxZoom: MAP_SETTINGS.boundaryMaxZoom,
      duration: FIT_DURATION_MS,
    });
  }, [loadedMap, boundary]);

  useEffect(() => {
    if (boundaryStatus !== "error" || !selectedLocation) return;

    toast.error(
      `Couldn't load the boundary of ${formatLocationLabel(selectedLocation)}.`,
    );
  }, [boundaryStatus, selectedLocation]);

  useEffect(() => {
    if (radiusMeters === lastRadiusRef.current) return;
    lastRadiusRef.current = radiusMeters;

    const center = circleCenterRef.current;
    if (!loadedMap || !center) {
      // No circle yet: it will be drawn at this radius.
      drawnRadiusRef.current = radiusMeters;
      return;
    }

    // Grow or shrink the circle from wherever it is now, even mid-animation.
    cancelAnimationFrame(radiusAnimationRef.current);
    const from = drawnRadiusRef.current;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / RADIUS_ANIMATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      drawnRadiusRef.current = from + (radiusMeters - from) * eased;
      drawRadiusCircle(
        loadedMap,
        circleCenterRef.current ?? center,
        drawnRadiusRef.current,
      );

      if (progress < 1) {
        radiusAnimationRef.current = requestAnimationFrame(tick);
      }
    };
    radiusAnimationRef.current = requestAnimationFrame(tick);
    fitToCircle();
  }, [fitToCircle, loadedMap, radiusMeters]);

  useEffect(() => {
    mapElementRef.current
      ?.querySelectorAll<HTMLElement>("[data-report-id]")
      .forEach((element) => {
        element.setAttribute(
          "aria-pressed",
          String(element.dataset.reportId === selectedReportId),
        );
      });
  }, [selectedReportId]);

  const selectReportByOffset = (offset: number) => {
    if (selectedReportIndex < 0) return;

    const nextIndex =
      (selectedReportIndex + offset + MOCK_EPICENTER_REPORTS.length) %
      MOCK_EPICENTER_REPORTS.length;
    setSelectedReportId(MOCK_EPICENTER_REPORTS[nextIndex].id);
  };

  return (
    <section className="flex h-full overflow-hidden bg-white">
      <div className="relative min-h-0 flex-1">
        {/*
          MapLibre's stylesheet makes the map element position: relative, and
          beats Tailwind classes on it, so a wrapper does the positioning.
        */}
        <div className="absolute inset-0">
          <div ref={mapElementRef} className="size-full" />
        </div>

        {/*
          The title card, then the search controls, wrapping below it when the
          map is too narrow for one row. The controls are pulled up by their
          labels' height (-mt-5), so the boxes' top edges line up with the
          card's and the labels sit above them; the taller row gap (gap-y-8)
          keeps those labels clear of the card when the controls wrap. Only
          the cards themselves take clicks; the space around them is left to
          the map.
        */}
        <div
          ref={controlsRef}
          className="pointer-events-none absolute left-5 right-20 top-5 z-10 flex flex-wrap items-start gap-x-3 gap-y-8 *:pointer-events-auto"
        >
          {header}

          <div className="-mt-5 flex w-[min(91vw,680px)] flex-col gap-3 lg:w-[680px] lg:flex-row lg:items-end">
            <MapControlField label="Location" className="w-full lg:w-[340px]">
              <LocationSearch
                locations={HISTORICAL_CATALOG_LOCATIONS}
                value={selectedLocation}
                onLocationChange={(location) => {
                  // A new place's details wait for a click on it.
                  setSelectedLocation(location);
                  setIsPlaceInfoOpen(false);
                }}
                isLoading={boundaryStatus === "loading"}
              />
            </MapControlField>

            <MapControlField label="Radius" className="w-full lg:w-[150px]">
              <RadiusDropdown
                defaultValue={DEFAULT_HISTORICAL_CATALOG_RADIUS.value}
                defaultUnit={DEFAULT_HISTORICAL_CATALOG_RADIUS.unit}
                label=""
                min={1}
                max={500}
                className="h-full"
                controlClassName="h-full border-0 shadow-none"
                stepperClassName="border-l-0"
                onRadiusChange={(value, unit) => setRadius({ value, unit })}
              />
            </MapControlField>

            <button
              type="button"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-pagsubay-sky-600 px-6 text-sm font-semibold text-white shadow-lg transition hover:bg-pagsubay-sky-700"
              onClick={() => fitToCircle()}
            >
              <LocateFixed className="size-4" />
              Confirm
            </button>
          </div>
        </div>

        <button
          type="button"
          className="absolute right-5 top-5 z-10 inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-pagsubay-slate-700 shadow-md ring-1 ring-pagsubay-slate-200"
          aria-label="Current map location"
        >
          <MapPin className="size-5" />
        </button>

        <MapLayersControl
          className="absolute bottom-5 left-5 z-10"
          visibleLayers={visibleLayers}
          onToggleLayer={(id) =>
            setVisibleLayers((visible) => toggleMapLayer(visible, id))
          }
        />

        {/* Bottom right, clear of the map's credits, so that it stays in view
            beside the Layers popup while layers are picked. */}
        <MapLegend
          className="absolute bottom-12 right-2.5 z-10"
          visibleLayers={visibleLayers}
        />
      </div>

      {selectedReport ? (
        <IntensityReportPanel
          report={selectedReport}
          currentIndex={selectedReportIndex}
          totalReports={MOCK_EPICENTER_REPORTS.length}
          onPrevious={() => selectReportByOffset(-1)}
          onNext={() => selectReportByOffset(1)}
        />
      ) : isPlaceInfoOpen && selectedLocation ? (
        <PlaceInfoPanel
          location={selectedLocation}
          onClose={() => setIsPlaceInfoOpen(false)}
          initialTab={areaLayer === "soil-types" ? "soil-types" : "population"}
        />
      ) : null}
    </section>
  );
}
