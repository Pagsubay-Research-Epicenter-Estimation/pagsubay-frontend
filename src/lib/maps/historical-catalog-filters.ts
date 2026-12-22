import { HISTORICAL_CATALOG_LOCATIONS } from "@/data/locations";
import {
  DEFAULT_HISTORICAL_CATALOG_LOCATION,
  DEFAULT_HISTORICAL_CATALOG_RADIUS,
  HISTORICAL_CATALOG_FIRST_YEAR,
  HISTORICAL_CATALOG_RADIUS_LIMITS,
  getCurrentCatalogMonth,
} from "@/lib/config/historical-catalog";
import { METERS_PER_RADIUS_UNIT } from "@/lib/maps/radius";
import type { RadiusUnit } from "@/lib/types/historical-catalog";

type Radius = { value: number; unit: RadiusUnit };

export type CatalogFilters = {
  locationId: string | null;
  radius: Radius;
  appliedRadius: Radius;
  month: string;
};

const STORAGE_KEY = "pagsubay:historical-catalog-filters";

function isRadius(value: unknown): value is Radius {
  const radius = value as Partial<Radius> | null;
  return (
    typeof radius?.value === "number" &&
    Number.isFinite(radius.value) &&
    radius.value >= HISTORICAL_CATALOG_RADIUS_LIMITS.min &&
    radius.value <= HISTORICAL_CATALOG_RADIUS_LIMITS.max &&
    typeof radius.unit === "string" &&
    Object.hasOwn(METERS_PER_RADIUS_UNIT, radius.unit)
  );
}

export function isCatalogMonth(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(value) &&
    Number(value.slice(0, 4)) >= HISTORICAL_CATALOG_FIRST_YEAR &&
    value.slice(0, 4) <= getCurrentCatalogMonth().slice(0, 4)
  );
}

export function loadCatalogFilters(): CatalogFilters {
  const defaults: CatalogFilters = {
    locationId: DEFAULT_HISTORICAL_CATALOG_LOCATION?.id ?? null,
    radius: DEFAULT_HISTORICAL_CATALOG_RADIUS,
    appliedRadius: DEFAULT_HISTORICAL_CATALOG_RADIUS,
    month: getCurrentCatalogMonth(),
  };

  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "null",
    ) as Partial<CatalogFilters> | null;
    if (!saved) return defaults;

    const savedLocation = HISTORICAL_CATALOG_LOCATIONS.find(
      (location) => location.id === saved.locationId,
    );
    const region = savedLocation?.level === "region"
      ? savedLocation
      : savedLocation?.parents.find((parent) => parent.level === "region");
    const locationId = saved.locationId === null
      ? null
      : region?.hasBoundary ? region.id : defaults.locationId;
    const radius = isRadius(saved.radius) ? saved.radius : defaults.radius;

    return {
      locationId: locationId ?? null,
      radius,
      appliedRadius: isRadius(saved.appliedRadius) ? saved.appliedRadius : radius,
      month: isCatalogMonth(saved.month) ? saved.month : defaults.month,
    };
  } catch {
    return defaults;
  }
}

export function saveCatalogFilters(filters: CatalogFilters) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
  } catch {
    // The filters still work when browser storage is unavailable.
  }
}
