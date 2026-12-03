import type { RadiusUnit } from "@/lib/types/historical-catalog";

export const METERS_PER_RADIUS_UNIT: Record<RadiusUnit, number> = {
  km: 1000,
  mi: 1609.344,
  m: 1,
  ft: 0.3048,
  yd: 0.9144,
  nmi: 1852,
  cm: 0.01,
  mm: 0.001,
  in: 0.0254,
  league: 4828.032,
};

export function metersFromRadius(value: number, unit: RadiusUnit) {
  return Math.max(1, value * METERS_PER_RADIUS_UNIT[unit]);
}
