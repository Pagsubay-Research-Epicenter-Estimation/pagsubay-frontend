"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type GeoJSONSource,
  type JumpToOptions,
  type PointLike,
} from "maplibre-gl";
import type { FeatureCollection, GeoJsonProperties } from "geojson";
import { PanelBottomOpen, PanelRightOpen } from "lucide-react";
import { toast } from "sonner";
import { CatalogSearch } from "@/components/features/catalogSearch";
import {
  EarthquakeListPanel,
  QUAKE_LIST_PANEL_ID,
  type QuakeListStatus,
} from "@/components/features/earthquakeListPanel";
import {
  epicenterSize,
  formatDay,
  tokenFontSize,
  tokenSize,
} from "@/components/features/quakeList";
import IntensityReportPanel from "@/components/features/intensityReportPanel";
import IntensityMapExplorer from "@/components/features/intensityMapExplorer";
import PlaceInfoPanel from "@/components/features/placeInfoPanel";
import { ShellSlot } from "@/components/layout/shell-slots";
import { HISTORICAL_CATALOG_MAPLIBRE as MAP_SETTINGS } from "@/lib/config/historical-catalog";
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
import { showMapLayers, visibleAreaLayer } from "@/lib/maps/map-layers";
import { useMapLayerStore } from "@/stores/useMapLayerStore";
import { cn } from "@/lib/utils";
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
/** The right-hand panel, and the map's button that brings it back once tucked away. */
const MAP_PANEL_ID = "map-panel";
const SHOW_PANEL_ID = "show-panel";

/**
 * An epicenter pin, after PHIVOLCS bulletin maps: a red dot sized by
 * magnitude, with the magnitude on it once the dot is big enough to read.
 * Under the pointer, here or in the sidebar list (data-hovered), or picked
 * (aria-pressed), the dot grows into the quake token the list draws,
 * magnitude and all. A picked one is darker and ringed, and pings for those
 * who allow motion.
 */
function createEpicenterMarker(
  report: EarthquakeReportSummary,
  { onSelect, onHover }: { onSelect: () => void; onHover: (hovering: boolean) => void },
) {
  const size = epicenterSize(report.magnitude);
  const token = tokenSize(report.magnitude);
  const magnitude = report.magnitude.toFixed(1);
  const element = document.createElement("button");
  element.type = "button";
  element.dataset.reportId = report.id;
  element.className =
    "group grid cursor-pointer place-items-center rounded-full aria-pressed:z-[2] data-[hovered=true]:z-[1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600";
  // The token's size, which also gives a small dot a bigger target.
  element.style.width = `${token}px`;
  element.style.height = `${token}px`;
  element.setAttribute(
    "aria-label",
    `Earthquake, magnitude ${report.magnitude}, ${report.date} ${report.time}, ${report.location}`,
  );
  element.setAttribute("aria-pressed", "false");
  // The token waits, unseen, at the dot's size (--dot) and grows from there.
  element.innerHTML = `
    <span aria-hidden="true" class="pointer-events-none col-start-1 row-start-1 hidden animate-ping rounded-full bg-pagsubay-red-600/35 [animation-duration:1.4s] [animation-iteration-count:3] motion-safe:group-aria-pressed:block" style="width:${token}px;height:${token}px"></span>
    <span aria-hidden="true" class="pointer-events-none col-start-1 row-start-1 grid place-items-center rounded-full bg-pagsubay-red-600 font-bold leading-none tabular-nums text-white shadow-[0_1px_3px_rgb(15_23_42/0.45)] ring-2 ring-white" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.34)}px">${size >= 24 ? magnitude : ""}</span>
    <span aria-hidden="true" class="pointer-events-none col-start-1 row-start-1 grid scale-(--dot) place-items-center rounded-full bg-pagsubay-red-600 font-bold leading-none tabular-nums text-white opacity-0 shadow-[0_1px_3px_rgb(15_23_42/0.45)] ring-2 ring-white transition-[opacity,scale] duration-150 ease-out group-hover:scale-100 group-hover:opacity-100 group-data-[hovered=true]:scale-100 group-data-[hovered=true]:opacity-100 group-aria-pressed:scale-100 group-aria-pressed:bg-pagsubay-red-700 group-aria-pressed:opacity-100 group-aria-pressed:outline-2 group-aria-pressed:outline-offset-1 group-aria-pressed:outline-pagsubay-red-700 motion-reduce:scale-100 motion-reduce:transition-opacity" style="--dot:${(size / token).toFixed(3)};width:${token}px;height:${token}px;font-size:${tokenFontSize(token)}px">${magnitude}</span>
  `;
  element.addEventListener("click", onSelect);
  element.addEventListener("pointerenter", () => onHover(true));
  element.addEventListener("pointerleave", () => onHover(false));
  element.addEventListener("focus", () => onHover(true));
  element.addEventListener("blur", () => onHover(false));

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
 * A Back button pressed from the keyboard (Enter or Space give a click with
 * no count), after which the focus is handed on to where Back led.
 */
function isKeyboardClick(event: React.MouseEvent) {
  return event.detail === 0;
}

/** When a quake happened, as text that sorts in time order. */
function quakeTime(report: EarthquakeReportSummary) {
  return report.occurredAt ?? `${report.date}T${report.time}`;
}

/**
 * Adds the searched location's highlight and the radius circle, both empty
 * for now, beneath the layer given.
 */
function addAreaLayers(map: MapLibreMap, beforeLayerId?: string) {
  map.addSource("boundary", { type: "geojson", data: EMPTY });
  map.addSource("radius", { type: "geojson", data: EMPTY });

  // The region is context: a light pagsubay-sky-600 (#0284c7) tint and outline.
  map.addLayer(
    {
      id: BOUNDARY_FILL_LAYER,
      type: "fill",
      source: "boundary",
      paint: { "fill-color": "#0284c7", "fill-opacity": 0.07 },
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
      paint: { "line-color": "#0284c7", "line-width": 1.5 },
    },
    beforeLayerId,
  );
  map.addLayer(
    {
      id: "radius-fill",
      type: "fill",
      source: "radius",
      paint: { "fill-color": "#0369a1", "fill-opacity": 0.14 },
    },
    beforeLayerId,
  );
  // The searched area leads: a pagsubay-sky-700 (#0369a1) dashed edge. Over
  // the population and soil colours the circle is drawn as this edge alone.
  map.addLayer(
    {
      id: "radius-outline",
      type: "line",
      source: "radius",
      paint: {
        "line-color": "#0369a1",
        "line-opacity": 0.95,
        "line-width": 2,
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
  map.setPaintProperty(BOUNDARY_FILL_LAYER, "fill-opacity", overColouredAreas ? 0 : 0.07);
  map.setLayoutProperty("boundary-casing", "visibility", overColouredAreas ? "visible" : "none");
  map.setPaintProperty("boundary-outline", "line-color", overColouredAreas ? "#1e293b" : "#0284c7");
  map.setPaintProperty("radius-fill", "fill-opacity", overColouredAreas ? 0 : 0.14);
  map.setPaintProperty("radius-outline", "line-color", overColouredAreas ? "#0f172a" : "#0369a1");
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
 * The room to leave around a fitted area, starting below the hint drawn over
 * the top of the map. MapLibre refuses to move at all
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

type IntensityExploration = {
  report: EarthquakeReportSummary;
  observations: IntensityObservation[];
  startEstimation: boolean;
  catalogCamera: JumpToOptions;
};

export default function HistoricalCatalogMapLibre() {
  const [initialFilters] = useState(loadCatalogFilters);
  const initialRadiusMeters = metersFromRadius(
    initialFilters.appliedRadius.value,
    initialFilters.appliedRadius.unit,
  );
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  /** The hint over the top of the map, which fitted areas stay below. */
  const controlsRef = useRef<HTMLDivElement | null>(null);
  /** The map's box, and where it was on screen when last measured. */
  const mapBoxRef = useRef<HTMLDivElement | null>(null);
  const lastMapBoxRef = useRef<{ rect: DOMRect; windowWidth: number; windowHeight: number } | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const faultPopupRef = useRef<Popup | null>(null);
  const hoverPopupRef = useRef<Popup | null>(null);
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
  /** The layer picked in the sidebar's display options, if any. */
  const mapLayer = useMapLayerStore((state) => state.layer);
  const visibleLayers = useMemo(() => (mapLayer ? [mapLayer] : []), [mapLayer]);
  const areaLayer = visibleAreaLayer(visibleLayers);
  /** The right-hand panel, which its bar's button tucks away to give the map the room. */
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const panelRef = useRef<HTMLDivElement | null>(null);
  /** The radius drawn on the map and sent to the API, applied on Confirm or a new location. */
  const [appliedRadius, setAppliedRadius] = useState(initialFilters.appliedRadius);
  const [month, setMonth] = useState(initialFilters.month);
  /** The quake under the pointer, on the map or in the list. */
  const [hoveredReportId, setHoveredReportId] = useState<string | null>(null);
  /** The report was opened from the list, so it takes the focus. */
  const [focusReportOnOpen, setFocusReportOnOpen] = useState(false);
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
    refetch: refetchReports,
  } = useEarthquakeReports(filters, circleCenter !== null);
  /**
   * One marker per event ID, newest first, as the sidebar lists them. Entries
   * without one (approved submissions) are left out.
   */
  const epicenters = useMemo(
    () => circleCenter
      ? (reportPage?.data ?? [])
          .filter((report) => report.eventId !== null)
          .sort((a, b) => quakeTime(b).localeCompare(quakeTime(a)))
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

  /**
   * Resizes the map to its box. When the box moved because something beside,
   * above or under it took or gave up room (the panel coming and going, or
   * the search fields going to two lines), the map's content is kept still
   * on screen: without this the whole map would jump by half that much. A
   * resized window keeps the usual centre instead.
   */
  const syncMapBox = useCallback((map: MapLibreMap) => {
    const box = mapBoxRef.current;
    if (!box) return;
    const last = lastMapBoxRef.current;
    const rect = box.getBoundingClientRect();
    lastMapBoxRef.current = { rect, windowWidth: window.innerWidth, windowHeight: window.innerHeight };
    map.resize();
    if (
      !last ||
      last.windowWidth !== window.innerWidth ||
      last.windowHeight !== window.innerHeight ||
      map.isMoving()
    ) {
      return;
    }
    const shiftX = (rect.left + rect.right - last.rect.left - last.rect.right) / 2;
    const shiftY = (rect.top + rect.bottom - last.rect.top - last.rect.bottom) / 2;
    if (Math.abs(shiftX) >= 0.5 || Math.abs(shiftY) >= 0.5) {
      map.panBy([shiftX, shiftY], { animate: false });
    }
  }, []);

  useEffect(() => {
    const box = mapBoxRef.current;
    if (!loadedMap || !box) return;
    const observer = new ResizeObserver(() => syncMapBox(loadedMap));
    observer.observe(box);
    return () => observer.disconnect();
  }, [loadedMap, syncMapBox]);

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
      // The map stays flat and north-up.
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
    map.addControl(new NavigationControl({ showCompass: false }), "top-left");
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
      const isOnPlace = clickableFeaturesAt(event.point, [BOUNDARY_FILL_LAYER]).length > 0;
      setIsPlaceInfoOpen(isOnPlace);
      if (isOnPlace) setIsPanelOpen(true);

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
      hoverPopupRef.current?.remove();
      hoverPopupRef.current = null;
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
      createEpicenterMarker(report, {
        onSelect: () => {
          setSelectedReportId(report.id);
          setIsPlaceInfoOpen(false);
          setFocusReportOnOpen(false);
          setIsPanelOpen(true);
        },
        onHover: (hovering) =>
          setHoveredReportId((current) =>
            hovering ? report.id : current === report.id ? null : current,
          ),
      }).addTo(loadedMap),
    );
    return () => markers.forEach((marker) => marker.remove());
  }, [loadedMap, displayedEpicenters]);

  // A quake picked in the list, or by the report's arrows, may lie outside the
  // view: bring its pin in, keeping the zoom.
  useEffect(() => {
    if (!loadedMap || !selectedReport) return;
    const lngLat: [number, number] = [selectedReport.longitude, selectedReport.latitude];
    const { x, y } = loadedMap.project(lngLat);
    const { clientWidth, clientHeight } = loadedMap.getContainer();
    const margin = 48;
    if (x >= margin && x <= clientWidth - margin && y >= margin && y <= clientHeight - margin) return;
    loadedMap.easeTo({ center: lngLat, duration: FIT_DURATION_MS });
  }, [loadedMap, selectedReport]);

  // The hovered quake's magnitude, time and place, over its pin: from the
  // pin itself, or from its row in the list.
  useEffect(() => {
    if (!loadedMap) return;
    const report = displayedEpicenters.find((entry) => entry.id === hoveredReportId);
    if (!report) {
      hoverPopupRef.current?.remove();
      return;
    }
    hoverPopupRef.current ??= new Popup({
      closeButton: false,
      closeOnClick: false,
      maxWidth: "260px",
      className: "pointer-events-none",
    });
    hoverPopupRef.current
      // Clear of the token the hovered pin has grown into.
      .setOffset(tokenSize(report.magnitude) / 2 + 6)
      .setLngLat([report.longitude, report.latitude])
      .setDOMContent(
        createPopupContent({
          title: `Magnitude ${report.magnitude.toFixed(1)}`,
          details: [`${formatDay(report.date)} · ${report.time} PHT`, report.location],
        }),
      )
      .addTo(loadedMap);
  }, [loadedMap, hoveredReportId, displayedEpicenters]);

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
        element.dataset.hovered = String(element.dataset.reportId === hoveredReportId);
      });
  }, [loadedMap, selectedReportId, hoveredReportId, displayedEpicenters]);

  const selectReportByOffset = (offset: number) => {
    const next = selectedReportIndex < 0 ? undefined : epicenters[selectedReportIndex + offset];
    if (next) setSelectedReportId(next.id);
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

  /**
   * Leaves the intensity map for the catalog, with the map as it was before.
   * A search changed meanwhile, in the top bar, leaves it too.
   */
  const leaveExploration = () => {
    if (!exploration || !loadedMap) return;
    loadedMap.stop();
    loadedMap.jumpTo(exploration.catalogCamera);
    exploringRef.current = false;
    setExploration(null);
  };

  const backToReport = (event: React.MouseEvent) => {
    if (!exploration) return;
    const { report } = exploration;
    leaveExploration();
    setSelectedReportId(report.id);
    setFocusReportOnOpen(isKeyboardClick(event));
  };

  const selectMonth = (nextMonth: string | null | undefined) => {
    if (!isCatalogMonth(nextMonth)) return;
    leaveExploration();
    setMonth(nextMonth);
    setSelectedReportId(null);
  };

  const changeLocation = (location: LocationOption | null) => {
    leaveExploration();
    // A new place's details wait for a click on it.
    setSelectedLocation(location);
    setIsPlaceInfoOpen(false);
    setAppliedRadius(radius);
    setSelectedReportId(null);
  };

  /** A radius typed in but not applied yet: Confirm applies it. */
  const radiusPending = metersFromRadius(radius.value, radius.unit) !== radiusMeters;

  const confirmSearch = () => {
    leaveExploration();
    if (!radiusPending) fitToCircle();
    setAppliedRadius(radius);
    setSelectedReportId(null);
  };

  const selectFromList = (id: string) => {
    setSelectedReportId(id);
    setIsPlaceInfoOpen(false);
    setFocusReportOnOpen(true);
  };

  // Back from a report, the keyboard lands on that quake's row in the list.
  const backToList = (event: React.MouseEvent) => {
    const id = selectedReportId;
    setSelectedReportId(null);
    if (!id || !isKeyboardClick(event)) return;
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`[data-quake-row="${CSS.escape(id)}"]`)?.focus();
    });
  };

  const closePlaceInfo = (event: React.MouseEvent) => {
    setIsPlaceInfoOpen(false);
    if (!isKeyboardClick(event)) return;
    requestAnimationFrame(() => document.getElementById(QUAKE_LIST_PANEL_ID)?.focus());
  };

  // Tucked away by keyboard, the focus goes to the button that brings the
  // panel back; brought back by keyboard, it goes to the panel.
  const closePanel = (event: React.MouseEvent) => {
    setIsPanelOpen(false);
    if (!isKeyboardClick(event)) return;
    requestAnimationFrame(() => document.getElementById(SHOW_PANEL_ID)?.focus());
  };

  const openPanel = (event: React.MouseEvent) => {
    setIsPanelOpen(true);
    if (!isKeyboardClick(event)) return;
    requestAnimationFrame(() => panelRef.current?.focus());
  };

  const panelClose = { label: "Close the panel", onClick: closePanel, controls: MAP_PANEL_ID };

  const appliedRadiusLabel = `${appliedRadius.value} ${appliedRadius.unit}`;
  const monthLabel = formatMonth(month);

  /** The list's state: its status and loading wait on the region's outline first. */
  const listStatus: QuakeListStatus =
    !selectedLocation || boundaryStatus === "error"
      ? "no-region"
      : !circleCenter || (isLoadingReports && !reportPage)
        ? "loading"
        : reportsError && !reportPage
          ? "error"
          : "ready";
  const previousMonth = pagination?.previousMonth;
  const nextMonth = pagination?.nextMonth;

  /**
   * The next step on the map, shown over its top as HazardHunterPH does.
   * How the month's list is doing is the panel's to say.
   */
  const hint = exploration
    ? null
    : !selectedLocation
      ? "Search a region above to see its earthquakes."
      : !circleCenter
        ? boundaryStatus === "error"
          ? "Couldn't load this region's outline. Choose it again."
          : "Loading the region…"
        : radiusPending
          ? `Press Confirm to search within ${radius.value} ${radius.unit}.`
          : listStatus !== "ready" || epicenters.length === 0 || selectedReport || isPlaceInfoOpen
            ? null
            : (
                <>
                  <span className="pointer-coarse:hidden">Click</span>
                  <span className="hidden pointer-coarse:inline">Tap</span> a red
                  pin{isPanelOpen ? ", or a quake in the list," : ""} to see what people felt.
                </>
              );

  /** The panel's view on top of the list, if any: deeper views win. */
  const detailView =
    exploration && loadedMap
      ? "explorer"
      : selectedReport
        ? "report"
        : isPlaceInfoOpen && selectedLocation
          ? "place"
          : null;

  return (
    <>
      <ShellSlot name="header">
        <CatalogSearch
          location={selectedLocation}
          onLocationChange={changeLocation}
          isLocationLoading={boundaryStatus === "loading"}
          initialRadius={initialFilters.radius}
          onRadiusChange={(value, unit) => setRadius({ value, unit })}
          month={month}
          onMonthChange={selectMonth}
          canConfirm={circleCenter !== null}
          pendingRadius={radiusPending ? `${radius.value} ${radius.unit}` : null}
          onConfirm={confirmSearch}
        />
      </ShellSlot>

      <section className="flex h-full flex-col overflow-hidden bg-white">
        <div ref={mapBoxRef} className="relative min-h-0 min-w-0 flex-1">
          {/*
            MapLibre's stylesheet makes the map element position: relative, and
            beats Tailwind classes on it, so a wrapper does the positioning.
          */}
          <div className="absolute inset-0">
            <div ref={mapElementRef} className="size-full" />
          </div>

          <div
            ref={controlsRef}
            className={cn(
              "pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center px-14",
              // Clear of the button that brings the panel back.
              !isPanelOpen && "sm:pr-44",
            )}
          >
            {hint ? (
              <p className="max-w-xl rounded-md bg-pagsubay-slate-900/90 px-4 py-2 text-center text-sm font-medium text-white shadow-md">
                {hint}
              </p>
            ) : null}
          </div>

          {isPanelOpen ? null : (
            <button
              id={SHOW_PANEL_ID}
              type="button"
              onClick={openPanel}
              aria-controls={MAP_PANEL_ID}
              aria-expanded="false"
              className="absolute right-2.5 top-2.5 z-10 flex h-10 items-center gap-2 rounded-md border border-pagsubay-slate-300 bg-white px-3 text-sm font-semibold text-pagsubay-slate-800 shadow-md transition-[opacity,background-color,scale] duration-150 ease-out hover:bg-pagsubay-slate-50 active:scale-[0.97] active:bg-pagsubay-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 starting:opacity-0 motion-reduce:active:scale-100 max-sm:h-11 max-sm:px-3"
            >
              <PanelRightOpen className="size-4.5 max-lg:hidden" aria-hidden="true" />
              <PanelBottomOpen className="size-4.5 lg:hidden" aria-hidden="true" />
              <span className="sr-only">Show </span>
              <span className="max-sm:sr-only">Earthquakes</span>
            </button>
          )}
        </div>
      </section>

      {/*
        The month's list, and a quake's report or a place's details in its
        place, in the shell's panel slot: the whole height of the window at
        its right edge from 1024px, under the map below that. The list stays
        drawn while hidden, so it keeps its scroll for Back. Tucked away, the
        panel gives the map its room.
      */}
      <ShellSlot name="panel">
        <div
          id={MAP_PANEL_ID}
          ref={panelRef}
          role="region"
          aria-label="Earthquake panel"
          tabIndex={-1}
          hidden={!isPanelOpen}
          className="size-full bg-white outline-none"
        >
          <div
            hidden={detailView !== null}
            className="size-full transition-[opacity,translate] duration-150 ease-out starting:-translate-x-2 starting:opacity-0 motion-reduce:starting:translate-x-0"
          >
            <EarthquakeListPanel
              status={listStatus}
              monthLabel={monthLabel}
              radiusLabel={appliedRadiusLabel}
              reports={epicenters}
              selectedId={selectedReportId}
              onSelect={selectFromList}
              onHover={setHoveredReportId}
              onPreviousMonth={
                isCatalogMonth(previousMonth) && !isLoadingReports ? () => selectMonth(previousMonth) : null
              }
              onNextMonth={
                isCatalogMonth(nextMonth) && !isLoadingReports ? () => selectMonth(nextMonth) : null
              }
              onRetry={() => void refetchReports()}
              isRetrying={isLoadingReports}
              close={panelClose}
            />
          </div>

          {detailView ? (
            <div
              key={detailView}
              className="size-full transition-[opacity,translate] duration-150 ease-out starting:translate-x-2 starting:opacity-0 motion-reduce:starting:translate-x-0"
            >
              {exploration && loadedMap ? (
                <IntensityMapExplorer
                  key={exploration.report.id}
                  map={loadedMap}
                  report={exploration.report}
                  observations={exploration.observations}
                  startEstimation={exploration.startEstimation}
                  onBack={backToReport}
                  close={panelClose}
                />
              ) : selectedReport ? (
                <IntensityReportPanel
                  report={selectedReport}
                  currentIndex={selectedReportIndex}
                  totalReports={epicenters.length}
                  onPrevious={() => selectReportByOffset(-1)}
                  onNext={() => selectReportByOffset(1)}
                  onExplore={exploreIntensities}
                  onBack={backToList}
                  focusOnOpen={focusReportOnOpen}
                  close={panelClose}
                />
              ) : selectedLocation ? (
                <PlaceInfoPanel
                  location={selectedLocation}
                  onClose={closePlaceInfo}
                  initialTab={areaLayer === "soil-types" ? "soil-types" : "population"}
                  close={panelClose}
                />
              ) : null}
            </div>
          ) : null}
        </div>
      </ShellSlot>
    </>
  );
}
