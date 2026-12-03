import { HISTORICAL_CATALOG_REGIONS } from "@/data/regions";
import type { RadiusUnit } from "@/lib/types/historical-catalog";

export const DEFAULT_HISTORICAL_CATALOG_REGION =
  HISTORICAL_CATALOG_REGIONS[3];

export const DEFAULT_HISTORICAL_CATALOG_RADIUS = {
  value: 15,
  unit: "km" as RadiusUnit,
};

export const HISTORICAL_CATALOG_FIT_OPTIONS = {
  padding: [110, 90, 90, 330] as [number, number, number, number],
  maxZoom: 12,
};
