"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Map from "ol/Map";
import View from "ol/View";
import Feature from "ol/Feature";
import type { Coordinate } from "ol/coordinate";
import GeoJSON from "ol/format/GeoJSON";
import { Circle as CircleGeometry, Point } from "ol/geom";
import type Layer from "ol/layer/Layer";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import { fromLonLat } from "ol/proj";
import VectorSource from "ol/source/Vector";
import OSM from "ol/source/OSM";
import { defaults as defaultControls } from "ol/control";
import { MapPin, LocateFixed, Layers } from "lucide-react";
import { toast } from "sonner";
import { RadiusDropdown } from "@/components/features/radiusdropdown";
import { LocationSearch } from "@/components/features/locationSearch";
import { MapControlField } from "@/components/features/mapControlField";
import IntensityReportPanel from "@/components/features/intensityReportPanel";
import {
  DEFAULT_HISTORICAL_CATALOG_LOCATION,
  DEFAULT_HISTORICAL_CATALOG_RADIUS,
  HISTORICAL_CATALOG_BOUNDARY_FIT_OPTIONS,
  HISTORICAL_CATALOG_FIT_OPTIONS,
  HISTORICAL_CATALOG_INITIAL_VIEW,
} from "@/lib/config/historical-catalog";
import { HISTORICAL_CATALOG_LOCATIONS } from "@/data/locations";
import { MOCK_EPICENTER_REPORTS } from "@/data/mock-epicenter-reports";
import { useLocationBoundary } from "@/lib/hooks/use-location-boundary";
import { metersFromRadius } from "@/lib/maps/radius";
import { getInteriorPoint } from "@/lib/maps/geometry";
import { formatLocationLabel } from "@/lib/maps/location-search";
import {
  boundaryHighlightStyle,
  historicalCatalogFeatureStyle,
} from "@/lib/maps/historical-catalog-style";
import type { LocationOption } from "@/lib/types/historical-catalog";

// Boundaries arrive as GeoJSON in longitude/latitude; the map works in
// Web Mercator.
const boundaryFormat = new GeoJSON({
  dataProjection: "EPSG:4326",
  featureProjection: "EPSG:3857",
});

const INITIAL_RADIUS_METERS = metersFromRadius(
  DEFAULT_HISTORICAL_CATALOG_RADIUS.value,
  DEFAULT_HISTORICAL_CATALOG_RADIUS.unit,
);

function animateCircleRadius(circle: CircleGeometry, from: number, to: number) {
  const duration = 520;
  const startedAt = performance.now();

  const tick = (now: number) => {
    const progress = Math.min((now - startedAt) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    circle.setRadius(from + (to - from) * eased);

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
}

export default function HistoricalCatalogMap() {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const radiusFeatureRef = useRef<Feature<CircleGeometry> | null>(null);
  const boundarySourceRef = useRef<VectorSource | null>(null);
  const reportFeaturesRef = useRef<Feature<Point>[]>([]);
  const lastRadiusRef = useRef(INITIAL_RADIUS_METERS);
  const [selectedLocation, setSelectedLocation] =
    useState<LocationOption | null>(DEFAULT_HISTORICAL_CATALOG_LOCATION);
  const [radius, setRadius] = useState(DEFAULT_HISTORICAL_CATALOG_RADIUS);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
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

  const fitToCircle = React.useCallback((duration = 700) => {
    const map = mapRef.current;
    const circle = radiusFeatureRef.current?.getGeometry();
    if (!map || !circle) return;

    // Fit to the radius the circle is animating towards, not its current one.
    const [x, y] = circle.getCenter();
    const targetRadius = lastRadiusRef.current;
    map
      .getView()
      .fit([x - targetRadius, y - targetRadius, x + targetRadius, y + targetRadius], {
        duration,
        ...HISTORICAL_CATALOG_FIT_OPTIONS,
      });
  }, []);

  const placeRadiusCircle = React.useCallback((center: Coordinate) => {
    const radiusFeature = radiusFeatureRef.current;
    if (!radiusFeature) return;

    const circle = radiusFeature.getGeometry();
    if (circle) {
      circle.setCenter(center);
    } else {
      radiusFeature.setGeometry(
        new CircleGeometry(center, lastRadiusRef.current),
      );
    }
  }, []);

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return;

    // Gets its circle geometry once the first location boundary has loaded.
    const radiusFeature = new Feature<CircleGeometry>();
    const reportFeatures = MOCK_EPICENTER_REPORTS.map((report) => {
      const feature = new Feature({
        geometry: new Point(fromLonLat([report.longitude, report.latitude])),
      });

      feature.set("reportId", report.id);
      feature.set("isSelected", report.id === selectedReportId);
      return feature;
    });

    radiusFeatureRef.current = radiusFeature;
    reportFeaturesRef.current = reportFeatures;

    const boundarySource = new VectorSource();
    const boundaryLayer = new VectorLayer({
      source: boundarySource,
      style: boundaryHighlightStyle,
    });
    boundarySourceRef.current = boundarySource;

    const vectorSource = new VectorSource({
      features: [radiusFeature, ...reportFeatures],
    });

    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: historicalCatalogFeatureStyle,
    });

    const map = new Map({
      target: mapElementRef.current,
      layers: [
        new TileLayer({
          source: new OSM(),
          opacity: 0.55,
        }),
        boundaryLayer,
        vectorLayer,
      ],
      // The map stays north-up, so OpenLayers' rotate (reset-north) button
      // has nothing to do.
      controls: defaultControls({
        attribution: false,
        zoom: false,
        rotate: false,
      }),
      view: new View({
        center: fromLonLat(HISTORICAL_CATALOG_INITIAL_VIEW.center),
        zoom: HISTORICAL_CATALOG_INITIAL_VIEW.zoom,
        minZoom: 5,
        maxZoom: 18,
        enableRotation: false,
      }),
    });

    mapRef.current = map;

    // The boundary highlight is not clickable, so it must not change the
    // cursor or swallow clicks meant to deselect a report.
    const hitOptions = {
      layerFilter: (layer: Layer) => layer !== boundaryLayer,
    };

    map.on("click", (event) => {
      const feature = map.forEachFeatureAtPixel(
        event.pixel,
        (item) => item,
        hitOptions,
      );
      const reportId = feature?.get("reportId");

      if (typeof reportId === "string") {
        setSelectedReportId(reportId);
        return;
      }

      setSelectedReportId(null);
    });

    map.on("pointermove", (event) => {
      const hasFeature = map.hasFeatureAtPixel(event.pixel, hitOptions);
      map.getTargetElement().style.cursor = hasFeature ? "pointer" : "";
    });

    return () => {
      map.setTarget(undefined);
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const boundarySource = boundarySourceRef.current;
    if (!map || !boundarySource) return;

    boundarySource.clear();
    if (!boundary) return;
    const [feature] = boundaryFormat.readFeatures(boundary);
    const geometry = feature?.getGeometry();
    if (!feature || !geometry) return;

    boundarySource.addFeature(feature);
    placeRadiusCircle(fromLonLat(getInteriorPoint(boundary)));
    map.getView().fit(geometry.getExtent(), {
      duration: 700,
      ...HISTORICAL_CATALOG_BOUNDARY_FIT_OPTIONS,
    });
  }, [placeRadiusCircle, boundary]);

  useEffect(() => {
    if (boundaryStatus !== "error" || !selectedLocation) return;

    toast.error(
      `Couldn't load the boundary of ${formatLocationLabel(selectedLocation)}.`,
    );
  }, [boundaryStatus, selectedLocation]);

  useEffect(() => {
    const previousRadius = lastRadiusRef.current;
    if (radiusMeters === previousRadius) return;

    lastRadiusRef.current = radiusMeters;
    const circle = radiusFeatureRef.current?.getGeometry();
    if (!circle) return;

    animateCircleRadius(circle, previousRadius, radiusMeters);
    fitToCircle();
  }, [fitToCircle, radiusMeters]);

  useEffect(() => {
    reportFeaturesRef.current.forEach((feature) => {
      feature.set("isSelected", feature.get("reportId") === selectedReportId);
      feature.changed();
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
    <section className="flex h-[calc(100vh-11.5rem)] min-h-[560px] overflow-hidden rounded-lg border border-pagsubay-slate-300 bg-white shadow-md">
      <div className="relative min-h-0 flex-1">
        <div
          ref={mapElementRef}
          className="absolute inset-0"
          aria-label="Historical catalog map"
        />

        <div className="pointer-events-none absolute inset-0 bg-white/20" />

        <div className="absolute left-5 top-5 z-10 flex w-[min(91vw,680px)] flex-col gap-3 lg:w-[680px] lg:flex-row lg:items-end">
          <MapControlField label="Location" className="w-full lg:w-[340px]">
            <LocationSearch
              locations={HISTORICAL_CATALOG_LOCATIONS}
              value={selectedLocation}
              onLocationChange={setSelectedLocation}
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

        <button
          type="button"
          className="absolute right-5 top-5 z-10 inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-pagsubay-slate-700 shadow-md ring-1 ring-pagsubay-slate-200"
          aria-label="Current map location"
        >
          <MapPin className="size-5" />
        </button>

        <button
          type="button"
          className="absolute bottom-5 left-5 z-10 inline-flex size-10 items-center justify-center rounded-md bg-pagsubay-sky-600 text-white shadow-md"
          aria-label="Map layers"
        >
          <Layers className="size-5" />
        </button>
      </div>

      {selectedReport ? (
        <IntensityReportPanel
          report={selectedReport}
          currentIndex={selectedReportIndex}
          totalReports={MOCK_EPICENTER_REPORTS.length}
          onPrevious={() => selectReportByOffset(-1)}
          onNext={() => selectReportByOffset(1)}
        />
      ) : null}
    </section>
  );
}
