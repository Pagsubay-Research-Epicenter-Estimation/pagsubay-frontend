import type { GeoJsonProperties } from "geojson";
import type { ExpressionSpecification, MapLibreMap } from "maplibre-gl";

/*
 * public/population/population-map.geojson: every city and municipality's
 * outline with its PSA 2024 census population, the outline's area and the
 * people per km² that make. It was made once from the boundary files and the
 * place files beside it, simplified to about 200 m.
 *
 * 219 towns have only a placeholder in the boundary data. Their area was cut
 * out of their province's outline instead: where a province lacks one town,
 * that area is the town (San Juan in Metro Manila), and it has figures; where
 * it lacks several, their areas can't be told apart, so the feature only
 * names them (`province`, `towns`). Lakes the data lists as towns have no
 * population.
 */
export const POPULATION_MAP_URL = "/population/population-map.geojson";

/** The census year of the figures in the population map. */
export const POPULATION_MAP_YEAR = 2024;

export const POPULATION_FILL_LAYER = "population-density-fill";
const POPULATION_OUTLINE_LAYER = "population-density-outline";

/** Every MapLibre layer of the Population layer. */
export const POPULATION_LAYERS = [POPULATION_FILL_LAYER, POPULATION_OUTLINE_LAYER];

/**
 * People per km², in classes from `from` up to the next class: one blue,
 * light where few people live, dark where most do.
 */
export const DENSITY_CLASSES = [
  { from: 0, color: "#cce3fd" },
  { from: 100, color: "#9dc8f7" },
  { from: 250, color: "#6aabf1" },
  { from: 500, color: "#338ced" },
  { from: 1000, color: "#2370cd" },
  { from: 5000, color: "#1757ac" },
  { from: 20000, color: "#0e3d7e" },
] as const;

/** Towns whose outlines the boundary data doesn't have. */
export const NO_OUTLINE_COLOR = "#c2c2c2";

/** The colour of a density, as the map draws it. */
export function densityColor(density: number) {
  return DENSITY_CLASSES.findLast((densityClass) => density >= densityClass.from)!.color;
}

const FILL_COLOR = [
  "case",
  ["has", "towns"],
  NO_OUTLINE_COLOR,
  ["==", ["typeof", ["get", "density"]], "number"],
  [
    "step",
    ["get", "density"],
    DENSITY_CLASSES[0].color,
    ...DENSITY_CLASSES.slice(1).flatMap(({ from, color }) => [from, color]),
  ],
  // Lakes: drawn clear, so the map's own water shows.
  "rgba(0, 0, 0, 0)",
] as unknown as ExpressionSpecification;

/**
 * Draws the population map beneath the layer given. It is about 2 MB, so it
 * is only added, and downloaded, the first time the layer is turned on.
 */
export function addPopulationLayers(map: MapLibreMap, beforeLayerId?: string) {
  map.addSource("population-density", {
    type: "geojson",
    // Loaded by MapLibre's background worker, which needs the full address.
    data: new URL(POPULATION_MAP_URL, window.location.href).href,
    attribution: `Population: PSA ${POPULATION_MAP_YEAR} census`,
  });
  map.addLayer(
    {
      id: POPULATION_FILL_LAYER,
      type: "fill",
      source: "population-density",
      paint: { "fill-color": FILL_COLOR, "fill-opacity": 0.75 },
    },
    beforeLayerId,
  );
  // Thin white gaps between neighbouring towns, once they are big enough to see.
  map.addLayer(
    {
      id: POPULATION_OUTLINE_LAYER,
      type: "line",
      source: "population-density",
      paint: {
        "line-color": "#ffffff",
        "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.6, 12, 1.25],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 7, 0, 9, 0.8],
      },
    },
    beforeLayerId,
  );
}

const countFormat = new Intl.NumberFormat("en-PH");

/** MapLibre hands lists in a clicked feature's properties back as JSON text. */
function readList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

/** What the popup says about a clicked town: its population and density. */
export function describePopulationArea(properties: GeoJsonProperties) {
  const towns = readList(properties?.towns);
  if (towns.length > 0) {
    const province = typeof properties?.province === "string" ? `${properties.province}: ` : "";
    return {
      title: "No outlines in the map data",
      details: [`${province}${towns.join(", ")}`, "Search a town to see its PSA figures."],
    };
  }

  const name = typeof properties?.name === "string" ? properties.name : "Unnamed place";
  const { population, density, areaKm2 } = properties ?? {};
  if (typeof population !== "number" || typeof density !== "number") {
    return { title: name, details: ["No PSA population: a lake or other water"] };
  }
  return {
    title: name,
    details: [
      `${countFormat.format(population)} people (${POPULATION_MAP_YEAR})`,
      `${countFormat.format(density)} people per km²` +
        (typeof areaKm2 === "number" ? ` · ${countFormat.format(areaKm2)} km²` : ""),
    ],
  };
}
