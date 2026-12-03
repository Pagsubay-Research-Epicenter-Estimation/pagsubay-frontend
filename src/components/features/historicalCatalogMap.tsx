"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Map from "ol/Map";
import View from "ol/View";
import Feature from "ol/Feature";
import { Circle as CircleGeometry, Point } from "ol/geom";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import { fromLonLat } from "ol/proj";
import VectorSource from "ol/source/Vector";
import OSM from "ol/source/OSM";
import { defaults as defaultControls } from "ol/control";
import { MapPin, LocateFixed, Layers } from "lucide-react";
import { RadiusDropdown } from "@/components/features/radiusdropdown";
import { RegionDropdown } from "@/components/features/regiondropdown";
import { MapControlField } from "@/components/features/mapControlField";
import IntensityReportPanel from "@/components/features/intensityReportPanel";
import {
  DEFAULT_HISTORICAL_CATALOG_RADIUS,
  DEFAULT_HISTORICAL_CATALOG_REGION,
  HISTORICAL_CATALOG_FIT_OPTIONS,
} from "@/lib/config/historical-catalog";
import { HISTORICAL_CATALOG_REGIONS } from "@/data/regions";
import { MOCK_EPICENTER_REPORTS } from "@/data/mock-epicenter-reports";
import { metersFromRadius } from "@/lib/maps/radius";
import { historicalCatalogFeatureStyle } from "@/lib/maps/historical-catalog-style";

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
  const circleRef = useRef<CircleGeometry | null>(null);
  const reportFeaturesRef = useRef<Feature<Point>[]>([]);
  const lastRadiusRef = useRef(15000);
  const initialCenterRef = useRef(
    fromLonLat(DEFAULT_HISTORICAL_CATALOG_REGION.center),
  );
  const initialRadiusRef = useRef(
    metersFromRadius(
      DEFAULT_HISTORICAL_CATALOG_RADIUS.value,
      DEFAULT_HISTORICAL_CATALOG_RADIUS.unit,
    ),
  );
  const [selectedRegion, setSelectedRegion] = useState(
    DEFAULT_HISTORICAL_CATALOG_REGION,
  );
  const [radius, setRadius] = useState(DEFAULT_HISTORICAL_CATALOG_RADIUS);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const selectedCenter = useMemo(
    () => fromLonLat(selectedRegion.center),
    [selectedRegion],
  );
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
    const circle = circleRef.current;
    if (!map || !circle) return;

    map.getView().fit(circle.getExtent(), {
      duration,
      ...HISTORICAL_CATALOG_FIT_OPTIONS,
    });
  }, []);

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return;

    const circle = new CircleGeometry(
      initialCenterRef.current,
      initialRadiusRef.current,
    );
    const radiusFeature = new Feature({ geometry: circle });
    const reportFeatures = MOCK_EPICENTER_REPORTS.map((report) => {
      const feature = new Feature({
        geometry: new Point(fromLonLat([report.longitude, report.latitude])),
      });

      feature.set("reportId", report.id);
      feature.set("isSelected", report.id === selectedReportId);
      return feature;
    });

    circleRef.current = circle;
    reportFeaturesRef.current = reportFeatures;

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
        vectorLayer,
      ],
      controls: defaultControls({ attribution: false, zoom: false }),
      view: new View({
        center: initialCenterRef.current,
        zoom: 9,
        minZoom: 5,
        maxZoom: 18,
      }),
    });

    mapRef.current = map;
    fitToCircle(650);

    map.on("click", (event) => {
      const feature = map.forEachFeatureAtPixel(event.pixel, (item) => item);
      const reportId = feature?.get("reportId");

      if (typeof reportId === "string") {
        setSelectedReportId(reportId);
        return;
      }

      setSelectedReportId(null);
    });

    map.on("pointermove", (event) => {
      const hasFeature = map.hasFeatureAtPixel(event.pixel);
      map.getTargetElement().style.cursor = hasFeature ? "pointer" : "";
    });

    return () => {
      map.setTarget(undefined);
      mapRef.current = null;
    };
  }, [fitToCircle]);

  useEffect(() => {
    const map = mapRef.current;
    const circle = circleRef.current;
    if (!map || !circle) return;

    circle.setCenter(selectedCenter);
    animateCircleRadius(circle, lastRadiusRef.current, radiusMeters);
    lastRadiusRef.current = radiusMeters;

    fitToCircle();
  }, [fitToCircle, radiusMeters, selectedCenter]);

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
          <MapControlField label="Region" className="w-full lg:w-[340px]">
            <RegionDropdown
              regions={HISTORICAL_CATALOG_REGIONS}
              value={selectedRegion}
              onRegionChange={setSelectedRegion}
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
              controlClassName="h-full border-pagsubay-slate-200"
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
