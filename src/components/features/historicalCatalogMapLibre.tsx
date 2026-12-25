"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  MapLibreMap,
  Marker,
  Popup,
  setWorkerUrl,
  type GeoJSONSource,
  type JumpToOptions,
  type PointLike,
} from "maplibre-gl";
import type { FeatureCollection, GeoJsonProperties } from "geojson";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LocateFixed,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { RadiusDropdown } from "@/components/features/radiusdropdown";
import { LocationSearch } from "@/components/features/locationSearch";
import { MapControlField } from "@/components/features/mapControlField";
import { MapLayersControl } from "@/components/features/mapLayersControl";
import { MapLegend } from "@/components/features/mapLegend";
import { MonthFilter } from "@/components/features/monthFilter";
import IntensityReportPanel from "@/components/features/intensityReportPanel";
import IntensityMapExplorer from "@/components/features/intensityMapExplorer";
import PlaceInfoPanel from "@/components/features/placeInfoPanel";
import {
  HISTORICAL_CATALOG_RADIUS_LIMITS,
  HISTORICAL_CATALOG_MAPLIBRE as MAP_SETTINGS,
} from "@/lib/config/historical-catalog";
import { HISTORICAL_CATALOG_REGION_LOCATIONS } from "@/data/locations";
import { useEarthquakeReports } from "@/lib/queries/earthquake-report-queries";
import { useLocationBoundary } from "@/lib/hooks/use-location-boundary";
import { metersFromRadius } from "@/lib/maps/radius";
import {
  isCatalogMonth,
  loadCatalogFilters,
  saveCatalogFilters,
} from "@/lib/maps/historical-catalog-filters";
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
import type { LocationOption } from "@/lib/types/historical-catalog";
import type { EarthquakeReportSummary, IntensityObservation } from "@/lib/types/earthquake-report";

const EMPTY: FeatureCollection = { type: "FeatureCollection", features: [] };

/** The searched place's highlight, which opens its details when clicked. */
const BOUNDARY_FILL_LAYER = "boundary-fill";
/** The population and soil maps, whose areas show a popup when clicked. */
const AREA_FILL_LAYERS = [POPULATION_FILL_LAYER, SOIL_TYPES_FILL_LAYER];
const CATALOG_AREA_LAYERS = [BOUNDARY_FILL_LAYER, "boundary-outline", "radius-fill", "radius-outline"];

const FIT_DURATION_MS = 700;
const RADIUS_ANIMATION_MS = 520;

/**
 * A red circle centered on the epicenter, following PHIVOLCS bulletin maps.
 * aria-pressed keeps the selection indicator in sync with the report panel.
 */
function createEpicenterMarker(
  report: EarthquakeReportSummary,
  onSelect: () => void,
) {
  const element = document.createElement("button");
  element.type = "button";
  element.dataset.reportId = report.id;
  element.className =
    "group grid size-8 cursor-pointer place-items-center rounded-full aria-pressed:z-[1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600";
  element.setAttribute(
    "aria-label",
    `Earthquake ${report.eventId}, magnitude ${report.magnitude}, ${report.location}`,
  );
  element.setAttribute("aria-pressed", "false");
  element.innerHTML = `
    <span aria-hidden="true" class="pointer-events-none col-start-1 row-start-1 hidden size-5 animate-ping rounded-full bg-pagsubay-red-600/35 [animation-duration:1.8s] motion-safe:group-aria-pressed:block"></span>
    <span aria-hidden="true" class="pointer-events-none col-start-1 row-start-1 size-[18px] rounded-full bg-pagsubay-red-600 shadow-sm group-aria-pressed:bg-pagsubay-red-700"></span>
  `;
  element.addEventListener("click", onSelect);

  return new Marker({ element, anchor: "center" }).setLngLat([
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

type IntensityExploration = {
  report: EarthquakeReportSummary;
  observations: IntensityObservation[];
  startEstimation: boolean;
  catalogCamera: JumpToOptions;
};

export default function HistoricalCatalogMapLibre({
  header,
}: HistoricalCatalogMapLibreProps) {
  const [initialFilters] = useState(loadCatalogFilters);
  const initialRadiusMeters = metersFromRadius(
    initialFilters.appliedRadius.value,
    initialFilters.appliedRadius.unit,
  );
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  /** The title card and search controls drawn over the top of the map. */
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const faultPopupRef = useRef<Popup | null>(null);
  const exploringRef = useRef(false);
  /** Where the radius circle is drawn: inside the searched location. */
  const circleCenterRef = useRef<[number, number] | null>(null);
  /** The radius the circle has, or is animating towards. */
  const lastRadiusRef = useRef(initialRadiusMeters);
  /** The radius the circle is drawn at right now, mid-animation included. */
  const drawnRadiusRef = useRef(initialRadiusMeters);
  const radiusAnimationRef = useRef(0);
  /** The map, once its style has loaded and the layers above are added. */
  const [loadedMap, setLoadedMap] = useState<MapLibreMap | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LocationOption | null>(
    () => HISTORICAL_CATALOG_REGION_LOCATIONS.find(
      (location) => location.id === initialFilters.locationId,
    ) ?? null,
  );
  const [radius, setRadius] = useState(initialFilters.radius);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [exploration, setExploration] = useState<IntensityExploration | null>(null);
  /** Whether the searched place's PSA details are shown, after a click on it. */
  const [isPlaceInfoOpen, setIsPlaceInfoOpen] = useState(false);
  /** The layers picked with the Layers button. */
  const [visibleLayers, setVisibleLayers] = useState<MapLayerId[]>(
    DEFAULT_VISIBLE_LAYERS,
  );
  const areaLayer = visibleAreaLayer(visibleLayers);
  /** The radius drawn on the map and sent to the API, applied on Confirm or a new location. */
  const [appliedRadius, setAppliedRadius] = useState(initialFilters.appliedRadius);
  const [month, setMonth] = useState(initialFilters.month);
  const { boundary, status: boundaryStatus } =
    useLocationBoundary(selectedLocation);

  const radiusMeters = useMemo(
    () => metersFromRadius(appliedRadius.value, appliedRadius.unit),
    [appliedRadius],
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
            radiusKm: radiusMeters / 1000,
            month,
          }
        : { month },
    [circleCenter, radiusMeters, month],
  );
  const {
    data: reportPage,
    isFetching: isLoadingReports,
    error: reportsError,
  } = useEarthquakeReports(filters, circleCenter !== null);
  /** One marker per event ID. Entries without one (approved submissions) are left out. */
  const epicenters = useMemo(
    () => circleCenter
      ? (reportPage?.data ?? []).filter((report) => report.eventId !== null)
      : [],
    [circleCenter, reportPage],
  );
  const pagination = reportPage?.pagination;
  const selectedReportIndex = epicenters.findIndex(
    (report) => report.id === selectedReportId,
  );
  const selectedReport =
    selectedReportIndex >= 0 ? epicenters[selectedReportIndex] : null;
  const displayedEpicenters = useMemo(
    () => exploration ? [exploration.report] : epicenters,
    [exploration, epicenters],
  );

  useEffect(() => {
    saveCatalogFilters({
      locationId: selectedLocation?.id ?? null,
      radius,
      appliedRadius,
      month,
    });
  }, [selectedLocation, radius, appliedRadius, month]);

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

    // A pointer over what a click opens: a fault's name, a town's or soil's
    // popup, or the searched place's details. One check for all, so leaving
    // a fault that lies inside the place keeps the pointer. Layers hidden
    // with the Layers button are left out by MapLibre.
    map.on("mousemove", (event) => {
      if (exploringRef.current) {
        map.getCanvas().style.cursor = "";
        return;
      }
      const clickable = clickableFeaturesAt(event.point, [
        ACTIVE_FAULTS_CLICK_LAYER,
        BOUNDARY_FILL_LAYER,
        ...AREA_FILL_LAYERS,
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
    faultPopupRef.current = faultPopup;

    // Clicking a fault shows its name. Clicking the searched place, drawn as
    // the highlight, closes that and shows the place's details instead of
    // the report. Clicking anywhere else closes all three. Clicks on markers
    // reach the map too, and are handled by their buttons.
    map.on("click", (event) => {
      if (exploringRef.current) return;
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
        faultPopup.remove();
        return;
      }
      const describeArea =
        area.layer.id === SOIL_TYPES_FILL_LAYER
          ? describeSoilArea
          : describePopulationArea;
      faultPopup
        .setLngLat(event.lngLat)
        .setDOMContent(createPopupContent(describeArea(area.properties)))
        .addTo(map);
    });

    return () => {
      cancelAnimationFrame(radiusAnimationRef.current);
      faultPopup.remove();
      faultPopupRef.current = null;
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
    for (const layer of CATALOG_AREA_LAYERS) {
      loadedMap.setLayoutProperty(layer, "visibility", exploration ? "none" : "visible");
    }
  }, [loadedMap, exploration]);

  useEffect(() => {
    if (!loadedMap) return;

    loadedMap.getSource<GeoJSONSource>("boundary")?.setData(boundary ?? EMPTY);
    if (!boundary || !circleCenter) {
      cancelAnimationFrame(radiusAnimationRef.current);
      circleCenterRef.current = null;
      drawnRadiusRef.current = lastRadiusRef.current;
      loadedMap.getSource<GeoJSONSource>("radius")?.setData(EMPTY);
      return;
    }

    circleCenterRef.current = circleCenter;
    const [west, south, east, north] = getBounds(boundary);
    const [circleWest, circleSouth, circleEast, circleNorth] = getBounds(
      radiusCircle(circleCenter, lastRadiusRef.current),
    );
    drawRadiusCircle(loadedMap, circleCenter, drawnRadiusRef.current);
    loadedMap.fitBounds([
      Math.min(west, circleWest), Math.min(south, circleSouth),
      Math.max(east, circleEast), Math.max(north, circleNorth),
    ], {
      padding: fitPadding(loadedMap, controlsRef.current),
      maxZoom: MAP_SETTINGS.boundaryMaxZoom,
      duration: FIT_DURATION_MS,
    });
  }, [loadedMap, boundary, circleCenter]);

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

  // One red circle per epicenter in this month and area, redrawn when results change.
  // One side panel at a time: an epicenter's report replaces the place's details.
  useEffect(() => {
    if (!loadedMap) return;
    const markers = displayedEpicenters.map((report) =>
      createEpicenterMarker(report, () => {
        setSelectedReportId(report.id);
        setIsPlaceInfoOpen(false);
      }).addTo(loadedMap),
    );
    return () => markers.forEach((marker) => marker.remove());
  }, [loadedMap, displayedEpicenters]);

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
  }, [loadedMap, selectedReportId, displayedEpicenters]);

  const selectReportByOffset = (offset: number) => {
    if (selectedReportIndex < 0) return;

    const nextIndex =
      (selectedReportIndex + offset + epicenters.length) % epicenters.length;
    setSelectedReportId(epicenters[nextIndex].id);
  };

  const selectMonth = (nextMonth: string | null | undefined) => {
    if (!isCatalogMonth(nextMonth)) return;
    setMonth(nextMonth);
    setSelectedReportId(null);
  };

  const exploreIntensities = (observations: IntensityObservation[], startEstimation = false) => {
    const map = loadedMap;
    if (!map || !selectedReport || (!startEstimation && observations.length === 0)) return;
    map.stop();
    faultPopupRef.current?.remove();
    exploringRef.current = true;
    setExploration({
      report: selectedReport,
      observations,
      startEstimation,
      catalogCamera: {
        center: map.getCenter(),
        zoom: map.getZoom(),
        bearing: map.getBearing(),
        pitch: map.getPitch(),
        padding: map.getPadding(),
      },
    });
  };

  const backToCatalog = () => {
    if (!exploration || !loadedMap) return;
    loadedMap.stop();
    loadedMap.jumpTo(exploration.catalogCamera);
    exploringRef.current = false;
    setSelectedReportId(exploration.report.id);
    setExploration(null);
  };

  return (
    <section className="flex h-full flex-col overflow-hidden bg-white lg:flex-row">
      <div className="relative min-h-0 min-w-0 flex-1">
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
          className={`pointer-events-none absolute inset-x-5 top-5 z-10 flex-wrap items-start lg:flex-nowrap lg:[&>*:first-child]:shrink-0 gap-x-3 gap-y-8 *:pointer-events-auto ${exploration ? "hidden" : "flex"}`}
        >
          {header}

          <div className="-mt-5 flex w-[min(91vw,680px)] lg:mt-0 flex-col gap-3 lg:w-auto lg:min-w-0 lg:max-w-[760px] lg:flex-1 lg:flex-row lg:flex-wrap lg:items-end">
            <MapControlField label="Region" className="w-full lg:w-auto lg:min-w-[160px] lg:flex-1">
              <LocationSearch
                locations={HISTORICAL_CATALOG_REGION_LOCATIONS}
                value={selectedLocation}
                onLocationChange={(location) => {
                  // A new place's details wait for a click on it.
                  setSelectedLocation(location);
                  setIsPlaceInfoOpen(false);
                  setAppliedRadius(radius);
                  setSelectedReportId(null);
                }}
                isLoading={boundaryStatus === "loading"}
              />
            </MapControlField>

            <MapControlField label="Radius" className="w-full lg:w-[150px] lg:shrink-0">
              <RadiusDropdown
                defaultValue={initialFilters.radius.value}
                defaultUnit={initialFilters.radius.unit}
                label=""
                min={HISTORICAL_CATALOG_RADIUS_LIMITS.min}
                max={HISTORICAL_CATALOG_RADIUS_LIMITS.max}
                className="h-full"
                controlClassName="h-full border-0 shadow-none"
                stepperClassName="border-l-0"
                onRadiusChange={(value, unit) => setRadius({ value, unit })}
              />
            </MapControlField>

            <MapControlField label="Month" className="w-full lg:w-[170px] lg:shrink-0">
              <MonthFilter
                value={month}
                onChange={selectMonth}
              />
            </MapControlField>

            <button
              type="button"
              disabled={!circleCenter}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-pagsubay-sky-600 px-6 text-sm font-semibold text-white shadow-lg transition hover:bg-pagsubay-sky-700 disabled:opacity-50 lg:px-4"
              onClick={() => {
                if (metersFromRadius(radius.value, radius.unit) === radiusMeters) {
                  fitToCircle();
                }
                setAppliedRadius(radius);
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

        {exploration && (
          <div className="absolute left-5 top-5 z-10 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={backToCatalog}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-pagsubay-slate-800 shadow-md hover:bg-pagsubay-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600"
            >
              <ArrowLeft className="size-4" />
              Back to Catalog
            </button>
            <span className="flex h-10 items-center gap-2 rounded-md bg-white px-3 text-xs font-medium text-pagsubay-slate-700 shadow-md">
              <span className="size-3 rounded-full bg-pagsubay-red-600" aria-hidden="true" />
              Published epicenter
            </span>
          </div>
        )}

        <MapLayersControl
          className="absolute bottom-5 left-5 z-10"
          visibleLayers={visibleLayers}
          onToggleLayer={(id) =>
            setVisibleLayers((visible) => toggleMapLayer(visible, id))
          }
        />

        <MapLegend
          className="absolute bottom-12 right-2.5 z-10"
          visibleLayers={visibleLayers}
        />

        {!exploration && circleCenter && (
          <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center overflow-hidden rounded-md bg-white/95 text-sm text-pagsubay-slate-700 shadow-md ring-1 ring-pagsubay-slate-200">
            <button
              type="button"
              disabled={!isCatalogMonth(pagination?.previousMonth) || isLoadingReports}
              onClick={() => selectMonth(pagination?.previousMonth)}
              className="flex size-10 items-center justify-center hover:bg-pagsubay-slate-100 disabled:opacity-40"
              aria-label="Previous month"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="min-w-44 px-3 text-center" aria-live="polite">
              {isLoadingReports
                ? "Loading…"
                : reportsError
                  ? "Unable to load earthquakes"
                  : `${formatMonth(month)} · ${epicenters.length} earthquake${epicenters.length === 1 ? "" : "s"}`}
            </span>
            <button
              type="button"
              disabled={!isCatalogMonth(pagination?.nextMonth) || isLoadingReports}
              onClick={() => selectMonth(pagination?.nextMonth)}
              className="flex size-10 items-center justify-center hover:bg-pagsubay-slate-100 disabled:opacity-40"
              aria-label="Next month"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </div>

      {(exploration || selectedReport || (isPlaceInfoOpen && selectedLocation)) && (
        <div className="h-[45%] min-h-0 shrink-0 lg:h-full lg:w-[330px]">
          {exploration && loadedMap ? (
            <IntensityMapExplorer
              key={exploration.report.id}
              map={loadedMap}
              report={exploration.report}
              observations={exploration.observations}
              startEstimation={exploration.startEstimation}
            />
          ) : selectedReport ? (
            <IntensityReportPanel
              report={selectedReport}
              currentIndex={selectedReportIndex}
              totalReports={epicenters.length}
              onPrevious={() => selectReportByOffset(-1)}
              onNext={() => selectReportByOffset(1)}
              onExplore={exploreIntensities}
            />
          ) : isPlaceInfoOpen && selectedLocation ? (
            <PlaceInfoPanel
              location={selectedLocation}
              onClose={() => setIsPlaceInfoOpen(false)}
              initialTab={areaLayer === "soil-types" ? "soil-types" : "population"}
            />
          ) : null}
        </div>
      )}
    </section>
  );
}
