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
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  LocateFixed,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { RadiusDropdown } from "@/components/features/radiusdropdown";
import { LocationSearch } from "@/components/features/locationSearch";
import { MapControlField } from "@/components/features/mapControlField";
import { MonthFilter } from "@/components/features/monthFilter";
import IntensityReportPanel from "@/components/features/intensityReportPanel";
import PlaceInfoPanel from "@/components/features/placeInfoPanel";
import {
  DEFAULT_HISTORICAL_CATALOG_LOCATION,
  DEFAULT_HISTORICAL_CATALOG_RADIUS,
  HISTORICAL_CATALOG_MAPLIBRE as MAP_SETTINGS,
} from "@/lib/config/historical-catalog";
import { HISTORICAL_CATALOG_LOCATIONS } from "@/data/locations";
import { useEarthquakeReports } from "@/lib/queries/earthquake-report-queries";
import { useLocationBoundary } from "@/lib/hooks/use-location-boundary";
import { metersFromRadius } from "@/lib/maps/radius";
import { getBounds, getInteriorPoint, radiusCircle } from "@/lib/maps/geometry";
import {
  ACTIVE_FAULTS_CLICK_LAYER,
  addActiveFaultLayers,
  describeFault,
} from "@/lib/maps/active-faults";
import { formatLocationLabel } from "@/lib/maps/location-search";
import type { LocationOption } from "@/lib/types/historical-catalog";
import type { EarthquakeReportSummary } from "@/lib/types/earthquake-report";

const EMPTY: FeatureCollection = { type: "FeatureCollection", features: [] };

/** The searched place's highlight, which opens its details when clicked. */
const BOUNDARY_FILL_LAYER = "boundary-fill";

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
 * An epicenter's red pin, one per event ID. It's a button, so the keyboard can
 * reach it too. aria-pressed marks the selected one, drawn bigger and darker.
 */
function createEpicenterMarker(
  report: EarthquakeReportSummary,
  onSelect: () => void,
) {
  const element = document.createElement("button");
  element.type = "button";
  element.dataset.reportId = report.id;
  element.className =
    "block size-[34px] cursor-pointer text-[#ef4444] aria-pressed:z-10 aria-pressed:size-[50px] aria-pressed:text-[#b91c1c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600";
  element.setAttribute(
    "aria-label",
    `Earthquake ${report.eventId}, magnitude ${report.magnitude}, ${report.location}`,
  );
  element.setAttribute("aria-pressed", "false");
  element.innerHTML = PIN_SVG;
  element.addEventListener("click", onSelect);

  return new Marker({ element, anchor: "bottom" }).setLngLat([
    report.longitude,
    report.latitude,
  ]);
}

/** "2025-09" → "Sep 2025". */
function formatMonth(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber - 1).toLocaleDateString("en-PH", {
    month: "short",
    year: "numeric",
  });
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
  map.addLayer(
    {
      id: "radius-outline",
      type: "line",
      source: "radius",
      paint: { "line-color": "#0f172a", "line-opacity": 0.08, "line-width": 1 },
    },
    beforeLayerId,
  );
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

/** What the popup says about a clicked fault: its name and how it moves. */
function createFaultPopupContent(properties: GeoJsonProperties) {
  const { name, movement } = describeFault(properties);
  const content = document.createElement("div");
  const title = document.createElement("p");
  title.className = "text-sm font-semibold text-pagsubay-slate-900";
  title.textContent = name;
  content.append(title);

  if (movement) {
    const detail = document.createElement("p");
    detail.className = "text-xs text-pagsubay-slate-600";
    detail.textContent = `Movement: ${movement}`;
    content.append(detail);
  }
  return content;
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
  /** The radius sent to the API. It changes on Confirm or a new location, not while typing. */
  const [searchRadiusMeters, setSearchRadiusMeters] = useState(
    INITIAL_RADIUS_METERS,
  );
  /** The month shown, "YYYY-MM". Undefined means the latest month with earthquakes. */
  const [month, setMonth] = useState<string>();
  const { boundary, status: boundaryStatus } =
    useLocationBoundary(selectedLocation);

  const radiusMeters = useMemo(
    () => metersFromRadius(radius.value, radius.unit),
    [radius],
  );
  /** The circle's center, [longitude, latitude], inside the searched location. */
  const circleCenter = useMemo(
    () => (boundary ? getInteriorPoint(boundary) : null),
    [boundary],
  );
  const filters = useMemo(
    () =>
      circleCenter
        ? {
            longitude: circleCenter[0],
            latitude: circleCenter[1],
            radiusKm: searchRadiusMeters / 1000,
            month,
          }
        : { month },
    [circleCenter, searchRadiusMeters, month],
  );
  const {
    data: reportPage,
    isFetching: isLoadingReports,
    error: reportsError,
  } = useEarthquakeReports(filters, circleCenter !== null);
  /** One pin per event ID. Entries without one (approved submissions) are left out. */
  const epicenters = useMemo(
    () => (reportPage?.data ?? []).filter((report) => report.eventId !== null),
    [reportPage],
  );
  const pagination = reportPage?.pagination;
  const selectedReportIndex = epicenters.findIndex(
    (report) => report.id === selectedReportId,
  );
  const selectedReport =
    selectedReportIndex >= 0 ? epicenters[selectedReportIndex] : null;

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

    // A pointer over what a click opens: a fault's name, or the searched
    // place's details. One check for both, so leaving a fault that lies
    // inside the place keeps the pointer.
    map.on("mousemove", (event) => {
      const clickable = clickableFeaturesAt(event.point, [
        ACTIVE_FAULTS_CLICK_LAYER,
        BOUNDARY_FILL_LAYER,
      ]);
      map.getCanvas().style.cursor = clickable.length > 0 ? "pointer" : "";
    });

    // Closed by the click handler below, not by MapLibre: MapLibre would also
    // close it on the click meant to move it to another fault.
    const faultPopup = new Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 8,
      maxWidth: "280px",
    });

    // Clicking a fault shows its name. Clicking the searched place, drawn as
    // the highlight, closes that and shows the place's details instead of
    // the report. Clicking anywhere else closes all three. Clicks on pins
    // reach the map too, and are left to the pins.
    map.on("click", (event) => {
      const target = event.originalEvent.target;
      if (target instanceof Element && target.closest(".maplibregl-marker")) {
        return;
      }

      const [fault] = clickableFeaturesAt(event.point, [
        ACTIVE_FAULTS_CLICK_LAYER,
      ]);
      if (fault) {
        faultPopup
          .setLngLat(event.lngLat)
          .setDOMContent(createFaultPopupContent(fault.properties))
          .addTo(map);
        return;
      }

      faultPopup.remove();
      setSelectedReportId(null);
      setIsPlaceInfoOpen(
        clickableFeaturesAt(event.point, [BOUNDARY_FILL_LAYER]).length > 0,
      );
    });

    return () => {
      cancelAnimationFrame(radiusAnimationRef.current);
      faultPopup.remove();
      map.remove();
      mapRef.current = null;
      setLoadedMap(null);
    };
  }, []);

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

  // One red pin per epicenter in this month and area, redrawn when results change.
  // One side panel at a time: a pin's report replaces the place's details.
  useEffect(() => {
    if (!loadedMap) return;
    const markers = epicenters.map((report) =>
      createEpicenterMarker(report, () => {
        setSelectedReportId(report.id);
        setIsPlaceInfoOpen(false);
      }).addTo(loadedMap),
    );
    return () => markers.forEach((marker) => marker.remove());
  }, [loadedMap, epicenters]);

  useEffect(() => {
    if (reportsError) toast.error(reportsError.message);
  }, [reportsError]);

  useEffect(() => {
    mapElementRef.current
      ?.querySelectorAll<HTMLElement>("[data-report-id]")
      .forEach((element) => {
        element.setAttribute(
          "aria-pressed",
          String(element.dataset.reportId === selectedReportId),
        );
      });
  }, [selectedReportId, epicenters]);

  const selectReportByOffset = (offset: number) => {
    if (selectedReportIndex < 0) return;

    const nextIndex =
      (selectedReportIndex + offset + epicenters.length) % epicenters.length;
    setSelectedReportId(epicenters[nextIndex].id);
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
          The title card, then the search controls beside it. On wide screens
          (lg) they stay on one row, with the labels' tops in line with the
          card's top edge. On narrow screens the controls wrap below the card,
          pulled up by their labels' height (-mt-5) with a taller row gap
          (gap-y-8) to keep the labels clear of it. Only the cards themselves
          take clicks; the space around them is left to the map.
        */}
        <div
          ref={controlsRef}
          className="pointer-events-none absolute inset-x-5 top-5 z-10 flex flex-wrap items-start lg:flex-nowrap lg:[&>*:first-child]:shrink-0 gap-x-3 gap-y-8 *:pointer-events-auto"
        >
          {header}

          <div className="-mt-5 flex w-[min(91vw,680px)] lg:mt-0 flex-col gap-3 lg:w-auto lg:min-w-0 lg:max-w-[760px] lg:flex-1 lg:flex-row lg:flex-wrap lg:items-end">
            <MapControlField label="Location" className="w-full lg:w-auto lg:min-w-[160px] lg:flex-1">
              <LocationSearch
                locations={HISTORICAL_CATALOG_LOCATIONS}
                value={selectedLocation}
                onLocationChange={(location) => {
                  // A new place's details wait for a click on it.
                  setSelectedLocation(location);
                  setIsPlaceInfoOpen(false);
                  setSearchRadiusMeters(radiusMeters);
                  setMonth(undefined);
                  setSelectedReportId(null);
                }}
                isLoading={boundaryStatus === "loading"}
              />
            </MapControlField>

            <MapControlField label="Radius" className="w-full lg:w-[150px] lg:shrink-0">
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

            <MapControlField label="Month" className="w-full lg:w-[170px] lg:shrink-0">
              <MonthFilter
                value={pagination?.month ?? null}
                disabled={!pagination}
                onChange={(nextMonth) => {
                  setMonth(nextMonth);
                  setSelectedReportId(null);
                }}
              />
            </MapControlField>

            <button
              type="button"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-pagsubay-sky-600 px-6 text-sm font-semibold text-white shadow-lg transition hover:bg-pagsubay-sky-700 lg:px-4"
              onClick={() => {
                fitToCircle();
                setSearchRadiusMeters(radiusMeters);
                setMonth(undefined);
                setSelectedReportId(null);
              }}
            >
              <LocateFixed className="size-4" />
              Confirm
            </button>
          </div>

          <button
            type="button"
            className="ml-auto inline-flex shrink-0 size-10 items-center justify-center rounded-full bg-white/95 text-pagsubay-slate-700 shadow-md ring-1 ring-pagsubay-slate-200"
            aria-label="Current map location"
          >
            <MapPin className="size-5" />
          </button>
        </div>

        <button
          type="button"
          className="absolute bottom-5 left-5 z-10 inline-flex size-10 items-center justify-center rounded-md bg-pagsubay-sky-600 text-white shadow-md"
          aria-label="Map layers"
        >
          <Layers className="size-5" />
        </button>

        {circleCenter && (
          <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center overflow-hidden rounded-md bg-white/95 text-sm text-pagsubay-slate-700 shadow-md ring-1 ring-pagsubay-slate-200">
            <button
              type="button"
              disabled={!pagination?.previousMonth || isLoadingReports}
              onClick={() => {
                setMonth(pagination?.previousMonth ?? undefined);
                setSelectedReportId(null);
              }}
              className="flex size-10 items-center justify-center hover:bg-pagsubay-slate-100 disabled:opacity-40"
              aria-label="Previous month"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="min-w-44 px-3 text-center" aria-live="polite">
              {isLoadingReports
                ? "Loading…"
                : pagination?.month
                  ? `${formatMonth(pagination.month)} · ${epicenters.length} earthquake${epicenters.length === 1 ? "" : "s"}`
                  : "No earthquakes in this area"}
            </span>
            <button
              type="button"
              disabled={!pagination?.nextMonth || isLoadingReports}
              onClick={() => {
                setMonth(pagination?.nextMonth ?? undefined);
                setSelectedReportId(null);
              }}
              className="flex size-10 items-center justify-center hover:bg-pagsubay-slate-100 disabled:opacity-40"
              aria-label="Next month"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </div>

      {selectedReport ? (
        <IntensityReportPanel
          report={selectedReport}
          currentIndex={selectedReportIndex}
          totalReports={epicenters.length}
          onPrevious={() => selectReportByOffset(-1)}
          onNext={() => selectReportByOffset(1)}
        />
      ) : isPlaceInfoOpen && selectedLocation ? (
        <PlaceInfoPanel
          location={selectedLocation}
          onClose={() => setIsPlaceInfoOpen(false)}
        />
      ) : null}
    </section>
  );
}
