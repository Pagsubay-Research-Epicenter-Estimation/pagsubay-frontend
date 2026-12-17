import type { GeoJsonProperties } from "geojson";
import type { ExpressionSpecification, MapLibreMap } from "maplibre-gl";
import type { SoilGroup } from "@/lib/types/soil";

/** The soil map the Soil types layer draws (see soil-service.ts). */
export const SOIL_MAP_URL = "/soil-types/soil-map.geojson";

/** The soil map's name, shown in the map's credits and the place panel. */
export const SOIL_MAP_CREDIT = "PhilSoilSeries soil map";

export const SOIL_TYPES_FILL_LAYER = "soil-types-fill";
const SOIL_TYPES_OUTLINE_LAYER = "soil-types-outline";

/** Every MapLibre layer of the Soil types layer. */
export const SOIL_TYPES_LAYERS = [SOIL_TYPES_FILL_LAYER, SOIL_TYPES_OUTLINE_LAYER];

export type SoilMapClass = {
  id: "clayey" | "loamy-sandy" | "mountain" | "other";
  label: string;
  /** What it takes in, for the legend's tooltip and the panel. */
  detail: string;
  color: string;
  groups: SoilGroup[];
};

/*
 * On a map any two areas can touch, so only three colours stay easy to tell
 * apart, by colour-blind readers too: yellow, green and violet, checked with
 * every pair side by side. The eight texture groups fold into those three and
 * a grey for the rest; the popup and the place panel still name every soil.
 */
export const SOIL_MAP_CLASSES: SoilMapClass[] = [
  {
    id: "clayey",
    label: "Clayey soils",
    detail: "Clay and clay loam",
    color: "#6a4ce2",
    groups: ["clay", "clay-loam"],
  },
  {
    id: "loamy-sandy",
    label: "Loamy and sandy soils",
    detail: "Loam, sandy loam, sand and gravel",
    color: "#f2a600",
    groups: ["loam", "sandy-loam", "sand"],
  },
  {
    id: "mountain",
    label: "Mountain and rough land",
    detail: "Mountain soils, rock and rubble land, lava flows",
    color: "#008a17",
    groups: ["mountain"],
  },
  {
    id: "other",
    label: "Other soils",
    detail: "Wet soils, soil complexes and undifferentiated soils",
    color: "#c2c2c2",
    groups: ["wet", "other"],
  },
];

/** Each texture group in words, e.g. "Clay loam". */
export const SOIL_GROUP_NAMES: Record<SoilGroup, string> = {
  clay: "Clay",
  "clay-loam": "Clay loam",
  loam: "Loam",
  "sandy-loam": "Sandy loam",
  sand: "Sand and gravel",
  wet: "Wet soil",
  mountain: "Mountain or rough land",
  other: "Mixed soil",
};

const OTHER_CLASS = SOIL_MAP_CLASSES[SOIL_MAP_CLASSES.length - 1];

/** The map class, and colour, of a texture group. */
export function soilMapClass(group: SoilGroup): SoilMapClass {
  return SOIL_MAP_CLASSES.find((mapClass) => mapClass.groups.includes(group)) ?? OTHER_CLASS;
}

/** Each area's colour: its group's class, grey for anything else. */
const FILL_COLOR = [
  "match",
  ["get", "group"],
  ...SOIL_MAP_CLASSES.slice(0, -1).flatMap((mapClass) => [mapClass.groups, mapClass.color]),
  OTHER_CLASS.color,
] as unknown as ExpressionSpecification;

/**
 * Draws the soil map beneath the layer given. It is about 3 MB, so it is
 * only added, and downloaded, the first time the layer is turned on.
 */
export function addSoilTypeLayers(map: MapLibreMap, beforeLayerId?: string) {
  map.addSource("soil-types", {
    type: "geojson",
    // Loaded by MapLibre's background worker, which needs the full address.
    data: new URL(SOIL_MAP_URL, window.location.href).href,
    attribution: SOIL_MAP_CREDIT,
  });
  map.addLayer(
    {
      id: SOIL_TYPES_FILL_LAYER,
      type: "fill",
      source: "soil-types",
      paint: { "fill-color": FILL_COLOR, "fill-opacity": 0.7 },
    },
    beforeLayerId,
  );
  // Thin white gaps between neighbouring soils, once they are big enough to see.
  map.addLayer(
    {
      id: SOIL_TYPES_OUTLINE_LAYER,
      type: "line",
      source: "soil-types",
      paint: {
        "line-color": "#ffffff",
        "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.6, 12, 1.25],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 7, 0, 9, 0.7],
      },
    },
    beforeLayerId,
  );
}

function isSoilGroup(value: unknown): value is SoilGroup {
  return typeof value === "string" && value in SOIL_GROUP_NAMES;
}

/** What the popup says about a clicked soil: its name, texture and zone. */
export function describeSoilArea(properties: GeoJsonProperties) {
  const title =
    typeof properties?.description === "string" && properties.description
      ? properties.description
      : "Unnamed soil";
  const group = isSoilGroup(properties?.group) ? properties.group : "other";
  const zone = typeof properties?.zone === "string" ? properties.zone : null;
  return { title, details: [[SOIL_GROUP_NAMES[group], zone].filter(Boolean).join(" · ")] };
}
