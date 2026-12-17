import type { GeoJsonProperties } from "geojson";
import type { MapLibreMap } from "maplibre-gl";

/**
 * The Philippines' active faults: named fault lines from the GEM Global Active
 * Faults Database (the PHIVOLCS–GEM 2019 earthquake hazard model). The note at
 * the top of the file says exactly where it came from.
 */
export const ACTIVE_FAULTS_URL =
  "/active-faults/gem-active-faults-philippines.geojson";

/** The data's CC BY-SA 4.0 licence asks for this credit wherever it is shown. */
export const ACTIVE_FAULTS_ATTRIBUTION =
  '<a href="https://github.com/GEMScienceTools/gem-global-active-faults" target="_blank" rel="noopener noreferrer">GEM Global Active Faults</a> (CC BY-SA 4.0)';

/** An invisible, wider copy of the fault lines, so that they are easy to click. */
export const ACTIVE_FAULTS_CLICK_LAYER = "active-faults-click-area";

/** Every MapLibre layer of the Active faults layer. */
export const ACTIVE_FAULTS_LAYERS = [
  "active-faults-casing",
  "active-faults",
  ACTIVE_FAULTS_CLICK_LAYER,
];

/** Draws the faults as red lines, as on PHIVOLCS's fault maps, beneath the layer given. */
export function addActiveFaultLayers(map: MapLibreMap, beforeLayerId?: string) {
  map.addSource("active-faults", {
    type: "geojson",
    // MapLibre loads the file from its background worker, so it gets the
    // full address rather than one relative to the page.
    data: new URL(ACTIVE_FAULTS_URL, window.location.href).href,
    attribution: ACTIVE_FAULTS_ATTRIBUTION,
  });

  // A white edge 1 px wide on both sides of the line below: the red is about
  // as dark as the population and soil colours, and would sink into them.
  map.addLayer(
    {
      id: "active-faults-casing",
      type: "line",
      source: "active-faults",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#ffffff",
        "line-opacity": 0.9,
        "line-width": ["interpolate", ["linear"], ["zoom"], 5, 3.25, 9, 4, 13, 5.5],
      },
    },
    beforeLayerId,
  );
  map.addLayer(
    {
      id: "active-faults",
      type: "line",
      source: "active-faults",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#dc2626",
        // Thin at the whole-country view, bolder close up.
        "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1.25, 9, 2, 13, 3.5],
      },
    },
    beforeLayerId,
  );
  map.addLayer(
    {
      id: ACTIVE_FAULTS_CLICK_LAYER,
      type: "line",
      source: "active-faults",
      paint: { "line-color": "#000000", "line-opacity": 0, "line-width": 14 },
    },
    beforeLayerId,
  );
}

/** A fault's name, and how it moves (GEM's slip type, e.g. "Sinistral-Reverse"). */
export function describeFault(properties: GeoJsonProperties) {
  const name =
    typeof properties?.name === "string" && properties.name.trim()
      ? properties.name
      : "Unnamed fault";
  const movement =
    typeof properties?.slip_type === "string" &&
    properties.slip_type.trim() &&
    properties.slip_type !== "None"
      ? properties.slip_type
      : null;

  return { name, movement };
}
