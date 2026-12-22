import { HISTORICAL_CATALOG_REGION_LOCATIONS } from "@/data/locations";
import type { RadiusUnit } from "@/lib/types/historical-catalog";

/**
 * Region selected when the map opens. Set to null to start with an empty search.
 */
export const DEFAULT_HISTORICAL_CATALOG_LOCATION =
  HISTORICAL_CATALOG_REGION_LOCATIONS.find(
    (location) => location.id === "calabarzon-region-iv-a",
  ) ?? null;

/** Whole-country view shown until the selected location's boundary has loaded. */
export const HISTORICAL_CATALOG_INITIAL_VIEW = {
  center: [121.8, 12.8] as [number, number],
  zoom: 5.5,
};

export const DEFAULT_HISTORICAL_CATALOG_RADIUS = {
  value: 15,
  unit: "km" as RadiusUnit,
};

export const HISTORICAL_CATALOG_RADIUS_LIMITS = { min: 1, max: 500 };

export const HISTORICAL_CATALOG_FIT_OPTIONS = {
  padding: [110, 90, 90, 330] as [number, number, number, number],
  maxZoom: 12,
};

/**
 * Fitting the map to a searched location's boundary. Zooms closer than the
 * radius fit, so small cities such as Pateros are not lost in the view.
 */
export const HISTORICAL_CATALOG_BOUNDARY_FIT_OPTIONS = {
  ...HISTORICAL_CATALOG_FIT_OPTIONS,
  maxZoom: 14,
};

/**
 * The MapLibre version of the map (historicalCatalogMapLibre.tsx). The
 * settings above are for the OpenLayers one: MapLibre's zoom levels are one
 * lower for the same scale, so its numbers differ.
 */
export const HISTORICAL_CATALOG_MAPLIBRE = {
  /**
   * OpenFreeMap's free map styles, no API key needed: "liberty" (colourful),
   * "bright" or "positron" (pale, lets highlights stand out).
   */
  style: "https://tiles.openfreemap.org/styles/liberty",
  /** Whole-country view shown until the selected location's boundary has loaded. */
  center: [121.8, 12.8] as [number, number],
  zoom: 4.5,
  minZoom: 4,
  maxZoom: 17,
  /**
   * Room left around a fitted area. The top is counted from the bottom of
   * the title card and controls drawn over the map, however tall they are.
   */
  padding: { top: 24, right: 80, bottom: 80, left: 80 },
  /** Closest zoom when fitting the radius circle (Confirm, radius changes). */
  circleMaxZoom: 11,
  /** Closest zoom when fitting a searched location, so small cities show well. */
  boundaryMaxZoom: 13,
};

/** First year in the earthquake catalog CSV (2016_2026_master_mag5_plus.csv). */
export const HISTORICAL_CATALOG_FIRST_YEAR = 2016;

/** The current calendar month in Philippine time, in API format. */
export function getCurrentCatalogMonth() {
  const parts = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  return `${year}-${month}`;
}
