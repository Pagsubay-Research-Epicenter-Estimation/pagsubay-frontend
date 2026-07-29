export type RadiusUnit =
  | "km"
  | "mi"
  | "m"
  | "ft"
  | "yd"
  | "nmi"
  | "cm"
  | "mm"
  | "in"
  | "league";

export type RegionOption = {
  name: string;
  center: [number, number];
};

export type EpicenterReportStatus = "Pending" | "Approved";

export type EpicenterReport = {
  id: string;
  location: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  depthKm: number;
  magnitude: number;
  notes: string;
  submittedBy: string;
  status: EpicenterReportStatus;
};

export const HISTORICAL_CATALOG_REGIONS: RegionOption[] = [
  { name: "Region I - Ilocos Region", center: [120.58, 16.08] },
  { name: "Region II - Cagayan Valley", center: [121.77, 17.61] },
  { name: "Region III - Central Luzon", center: [120.74, 15.48] },
  { name: "Region IV-A - CALABARZON", center: [121.28, 14.1] },
  { name: "Region V - Bicol Region", center: [123.41, 13.42] },
  { name: "Region VI - Western Visayas", center: [122.54, 11.0] },
  { name: "Region VII - Central Visayas", center: [123.89, 10.32] },
  { name: "Region VIII - Eastern Visayas", center: [124.89, 11.24] },
  { name: "Region IX - Zamboanga Peninsula", center: [122.08, 7.82] },
  { name: "Region X - Northern Mindanao", center: [124.69, 8.02] },
  { name: "Region XI - Davao Region", center: [125.6, 7.19] },
  { name: "Region XII - SOCCSKSARGEN", center: [124.64, 6.5] },
  { name: "Region XIII - Caraga", center: [125.74, 8.95] },
  { name: "NCR - National Capital Region", center: [121.02, 14.6] },
  { name: "CAR - Cordillera Administrative Region", center: [120.92, 16.75] },
  {
    name: "BARMM - Bangsamoro Autonomous Region in Muslim Mindanao",
    center: [124.28, 7.12],
  },
  { name: "NIR - Negros Island Region", center: [123.07, 10.05] },
];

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

export const MOCK_EPICENTER_REPORTS: EpicenterReport[] = [
  {
    id: "IR-2025-001",
    location: "55 km S 79 E of Cortes (Surigao Del Sur)",
    timestamp: "12 September 2025 - 17:01:59",
    latitude: 9.24,
    longitude: 121.34,
    depthKm: 108.03,
    magnitude: 2.5,
    notes:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris elementum velit at facilisis euismod. Proin non metus leo.",
    submittedBy: "John Doe",
    status: "Pending",
  },
  {
    id: "IR-2025-002",
    location: "18 km NE of Calinan (Davao City)",
    timestamp: "14 September 2025 - 09:18:21",
    latitude: 7.21,
    longitude: 125.49,
    depthKm: 32.14,
    magnitude: 3.1,
    notes:
      "Light shaking reported by nearby barangays. No structural damage indicated in the initial field report.",
    submittedBy: "Maria Santos",
    status: "Approved",
  },
  {
    id: "IR-2025-003",
    location: "22 km NW of Malaybalay (Bukidnon)",
    timestamp: "18 September 2025 - 03:42:10",
    latitude: 8.32,
    longitude: 124.89,
    depthKm: 15.72,
    magnitude: 2.8,
    notes:
      "Instrumental event plotted from station readings. Report remains pending validation.",
    submittedBy: "Alex Rivera",
    status: "Pending",
  },
  {
    id: "IR-2025-004",
    location: "31 km E of Bayugan (Agusan Del Sur)",
    timestamp: "20 September 2025 - 22:09:45",
    latitude: 8.71,
    longitude: 126.03,
    depthKm: 64.2,
    magnitude: 3.4,
    notes:
      "Moderate depth event with isolated felt reports from adjacent municipalities.",
    submittedBy: "Lara Cruz",
    status: "Approved",
  },
  {
    id: "IR-2025-005",
    location: "44 km SE of Hinatuan (Surigao Del Sur)",
    timestamp: "25 September 2025 - 11:37:05",
    latitude: 8.07,
    longitude: 126.62,
    depthKm: 41.88,
    magnitude: 2.9,
    notes:
      "Epicenter estimate generated from mock catalog data for interface testing.",
    submittedBy: "Nico Reyes",
    status: "Pending",
  },
];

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
