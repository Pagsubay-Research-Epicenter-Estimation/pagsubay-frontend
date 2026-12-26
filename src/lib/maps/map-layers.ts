import type { MapLibreMap } from "maplibre-gl";
import { ACTIVE_FAULTS_LAYERS } from "@/lib/maps/active-faults";
import {
  addPopulationLayers,
  POPULATION_LAYERS,
} from "@/lib/maps/population-density";
import { addSoilTypeLayers, SOIL_TYPES_LAYERS } from "@/lib/maps/soil-types";

/** What the map can show, picked in the sidebar's display options. */
export type MapLayerId = "active-faults" | "population" | "soil-types";

export type MapLayerOption = {
  id: MapLayerId;
  label: string;
  /** What it shows, and where it comes from. */
  description: string;
};

export type MapLayerGroup = {
  id: string;
  title: string;
  subtitle: string;
  layers: MapLayerOption[];
};

/** The display options' choices, by project layer. Later layers add groups here. */
export const MAP_LAYER_GROUPS: MapLayerGroup[] = [
  {
    id: "layer-1",
    title: "Layer 1",
    subtitle: "Base geospatial context",
    layers: [
      {
        id: "active-faults",
        label: "Active faults",
        description: "Fault lines from the PHIVOLCS–GEM earthquake hazard model",
      },
      {
        id: "population",
        label: "Population",
        description: "People per km² in each city and municipality, PSA 2024 census",
      },
      {
        id: "soil-types",
        label: "Soil types",
        description: "Soil groups from the PhilSoilSeries soil map",
      },
    ],
  },
];

/** The layers that colour whole areas: over them the searched place and its radius are drawn as dark outlines, unfilled. */
export const AREA_LAYERS: readonly MapLayerId[] = ["population", "soil-types"];

/** The area layer shown, if any. */
export function visibleAreaLayer(visible: readonly MapLayerId[]) {
  return visible.find((layer) => AREA_LAYERS.includes(layer)) ?? null;
}

/** Each layer's MapLibre layers, and how to add those not on the map from the start. */
const MAPLIBRE_LAYERS: Record<
  MapLayerId,
  { ids: string[]; add?: (map: MapLibreMap, beforeLayerId?: string) => void }
> = {
  "active-faults": { ids: ACTIVE_FAULTS_LAYERS },
  population: { ids: POPULATION_LAYERS, add: addPopulationLayers },
  "soil-types": { ids: SOIL_TYPES_LAYERS, add: addSoilTypeLayers },
};

/**
 * Shows the layers given and hides the rest. The population and soil maps are
 * added, beneath the layer given, the first time they are shown, so their
 * files are only downloaded by those who look at them.
 */
export function showMapLayers(
  map: MapLibreMap,
  visible: readonly MapLayerId[],
  beforeLayerId?: string,
) {
  for (const [id, { ids, add }] of Object.entries(MAPLIBRE_LAYERS)) {
    const shown = visible.includes(id as MapLayerId);
    if (shown && add && !map.getLayer(ids[0])) add(map, beforeLayerId);
    for (const layerId of ids) {
      if (!map.getLayer(layerId)) continue;
      map.setLayoutProperty(layerId, "visibility", shown ? "visible" : "none");
    }
  }
}
