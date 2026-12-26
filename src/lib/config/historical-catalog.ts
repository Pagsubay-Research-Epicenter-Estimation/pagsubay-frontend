import type { LocationOption, RadiusUnit } from "@/lib/types/historical-catalog";

/**
 * Region selected when the map opens, by id from HISTORICAL_CATALOG_REGION_LOCATIONS
 * (@/data/locations). Null: the search starts empty.
 */
export const DEFAULT_HISTORICAL_CATALOG_LOCATION: LocationOption | null = null;

export const DEFAULT_HISTORICAL_CATALOG_RADIUS = {
  value: 15,
  unit: "km" as RadiusUnit,
};

export const HISTORICAL_CATALOG_RADIUS_LIMITS = { min: 1, max: 500 };

/** The catalog map's settings (historicalCatalogMapLibre.tsx). */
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
   * the hint drawn over the top of the map, however tall it is.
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
