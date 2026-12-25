import fs from "node:fs";
import path from "node:path";
import type { FeatureCollection } from "geojson";
import type { MapLibreMap } from "maplibre-gl";
import { renderToStaticMarkup } from "react-dom/server";
import { MapLegend } from "@/components/features/mapLegend";
import { HISTORICAL_CATALOG_LOCATIONS } from "@/data/locations";
import { ACTIVE_FAULTS_LAYERS } from "@/lib/maps/active-faults";
import {
  showMapLayers,
  toggleMapLayer,
  visibleAreaLayer,
  type MapLayerId,
} from "@/lib/maps/map-layers";
import {
  DENSITY_CLASSES,
  densityColor,
  describePopulationArea,
  POPULATION_LAYERS,
} from "@/lib/maps/population-density";
import { SOIL_TYPES_LAYERS } from "@/lib/maps/soil-types";

const PUBLIC_DIR = path.join(__dirname, "..", "..", "public");

describe("toggleMapLayer", () => {
  it("turns a layer on, and off again", () => {
    expect(toggleMapLayer([], "active-faults")).toEqual(["active-faults"]);
    expect(toggleMapLayer(["active-faults", "population"], "active-faults")).toEqual([
      "population",
    ]);
  });

  it("shows one of population and soil types at a time, with the faults", () => {
    const withPopulation = toggleMapLayer(["active-faults"], "population");
    const withSoils = toggleMapLayer(withPopulation, "soil-types");

    expect(withPopulation).toEqual(["active-faults", "population"]);
    expect(withSoils).toEqual(["active-faults", "soil-types"]);
    expect(visibleAreaLayer(withSoils)).toBe("soil-types");
    expect(visibleAreaLayer(["active-faults"])).toBeNull();
  });
});

describe("showMapLayers", () => {
  /** Just enough of a MapLibre map to see which layers are added, where, and shown. */
  function createFakeMap(layerIds: string[]) {
    const layers = new Map<string, { before?: string; visibility?: string }>(
      layerIds.map((id) => [id, {}]),
    );
    const sources = new Map<string, { data?: unknown }>();
    const map = {
      addSource(id: string, source: { data?: unknown }) {
        if (sources.has(id)) throw new Error(`There is already a source with ID "${id}"`);
        sources.set(id, source);
      },
      addLayer(layer: { id: string }, before?: string) {
        layers.set(layer.id, { before });
      },
      getLayer: (id: string) => layers.get(id),
      setLayoutProperty(id: string, _name: string, value: string) {
        layers.get(id)!.visibility = value;
      },
    };
    return { map: map as unknown as MapLibreMap, layers, sources };
  }

  const visibilities = (layers: Map<string, { visibility?: string }>, ids: string[]) =>
    ids.map((id) => layers.get(id)?.visibility);

  beforeAll(() => {
    // The layers load their files by full address, made from the page's.
    Object.assign(globalThis, {
      window: { location: { href: "http://localhost:3000/admin/historical-catalog" } },
    });
  });

  afterAll(() => {
    Reflect.deleteProperty(globalThis, "window");
  });

  it("adds the population and soil maps beneath the layer given, when first shown", () => {
    const { map, layers, sources } = createFakeMap(ACTIVE_FAULTS_LAYERS);

    showMapLayers(map, ["active-faults"], "boundary-fill");
    expect(sources.size).toBe(0);
    expect(visibilities(layers, ACTIVE_FAULTS_LAYERS)).toEqual(["visible", "visible", "visible"]);

    showMapLayers(map, ["population"], "boundary-fill");
    expect([...sources.keys()]).toEqual(["population-density"]);
    expect(sources.get("population-density")?.data).toBe(
      "http://localhost:3000/population/population-map.geojson",
    );
    expect(POPULATION_LAYERS.map((id) => layers.get(id)?.before)).toEqual([
      "boundary-fill",
      "boundary-fill",
    ]);
    expect(visibilities(layers, POPULATION_LAYERS)).toEqual(["visible", "visible"]);
    expect(visibilities(layers, ACTIVE_FAULTS_LAYERS)).toEqual(["none", "none", "none"]);
  });

  it("hides layers instead of removing them, and adds each map once", () => {
    const { map, layers, sources } = createFakeMap(ACTIVE_FAULTS_LAYERS);
    const steps: MapLayerId[][] = [
      ["soil-types"],
      ["population"],
      ["soil-types", "active-faults"],
    ];
    steps.forEach((visible) => showMapLayers(map, visible, "boundary-fill"));

    expect([...sources.keys()]).toEqual(["soil-types", "population-density"]);
    expect(visibilities(layers, SOIL_TYPES_LAYERS)).toEqual(["visible", "visible"]);
    expect(visibilities(layers, POPULATION_LAYERS)).toEqual(["none", "none"]);
    expect(visibilities(layers, ACTIVE_FAULTS_LAYERS)).toEqual([
      "visible",
      "visible",
      "visible",
    ]);
  });
});

describe("population map", () => {
  type MapProperties = {
    id: string;
    name?: string;
    population?: number | null;
    areaKm2?: number;
    density?: number | null;
    province?: string;
    towns?: string[];
  };
  const populationMap: FeatureCollection = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, "population", "population-map.geojson"), "utf8"),
  );
  const properties = populationMap.features.map(
    (feature) => feature.properties as MapProperties,
  );
  const featureIds = new Set(properties.map((place) => place.id));
  const cities = HISTORICAL_CATALOG_LOCATIONS.filter((location) => location.level === "city");

  it("has one area per city and municipality with an outline", () => {
    const missing = cities
      .filter((city) => city.hasBoundary && !featureIds.has(city.id))
      .map((city) => city.id);

    expect(featureIds.size).toBe(populationMap.features.length);
    expect(missing).toEqual([]);
  });

  it("covers towns without outlines with their province's leftover area", () => {
    const listedTowns = new Map(
      properties
        .filter((place) => place.towns)
        .map((place) => [place.id.replace(/\.without-outlines$/, ""), place.towns!]),
    );
    const uncovered = cities
      .filter((city) => !city.hasBoundary && !featureIds.has(city.id))
      .filter((city) => {
        const provinceId = city.id.split(".").slice(0, 2).join(".");
        return !listedTowns.get(provinceId)?.includes(city.name);
      })
      .map((city) => city.id)
      .sort();

    // A town's own area where it was the province's only gap, e.g. San Juan.
    expect(
      properties.find((place) => place.id === "national-capital-region.metropolitan-manila.san-juan"),
    ).toMatchObject({ population: 134312, areaKm2: 5.8, density: 23099 });
    // Not in their province's outline either, so there is nothing to draw;
    // Hinunangan is a stray copy of Southern Leyte's town under Quezon.
    expect(uncovered).toEqual([
      "autonomous-region-of-muslim-mindanao-armm.basilan.tuburan",
      "bicol-region-region-v.albay.santo-domingo",
      "calabarzon-region-iv-a.quezon.hinunangan",
      "eastern-visayas-region-viii.samar.santo-nino",
      "zamboanga-peninsula-region-ix.zamboanga-sibugay.alicia",
    ]);
  });

  // Densities are rounded to whole people, and areas to 0.1 km², which
  // moves Pateros's (2 km²) by 1.7%.
  it("gives each town's density as its population over its area", () => {
    const counted = properties.filter((place) => typeof place.population === "number");
    const wrong = counted
      .filter(
        ({ population, areaKm2, density }) =>
          typeof density !== "number" ||
          Math.abs(density - population! / areaKm2!) > Math.max(0.5, density * 0.02),
      )
      .map((place) => place.id);

    expect(wrong).toEqual([]);
    // Lakes the boundary data lists as towns.
    expect(properties.filter((place) => !place.towns && place.population == null)).toHaveLength(16);
  });
});

describe("densityColor", () => {
  it("colours each class from its lower bound up", () => {
    expect(densityColor(0)).toBe(DENSITY_CLASSES[0].color);
    expect(densityColor(99.9)).toBe(DENSITY_CLASSES[0].color);
    expect(densityColor(100)).toBe(DENSITY_CLASSES[1].color);
    expect(densityColor(826)).toBe(DENSITY_CLASSES[3].color);
    expect(densityColor(51579)).toBe(DENSITY_CLASSES[6].color);
  });
});

describe("describePopulationArea", () => {
  it("gives a town's population and density", () => {
    expect(
      describePopulationArea({
        name: "Davao City",
        population: 1848947,
        areaKm2: 2237.2,
        density: 826,
      }),
    ).toEqual({
      title: "Davao City",
      details: ["1,848,947 people (2024)", "826 people per km² · 2,237.2 km²"],
    });
  });

  it("names the towns of an area without outlines, as MapLibre hands them over", () => {
    expect(
      describePopulationArea({
        province: "Camarines Norte",
        towns: '["Mercedes","San Vicente"]',
      }),
    ).toEqual({
      title: "No outlines in the map data",
      details: ["Camarines Norte: Mercedes, San Vicente", "Search a town to see its PSA figures."],
    });
  });

  it("says a lake has no population", () => {
    expect(describePopulationArea({ name: "Taal lake", population: null })).toEqual({
      title: "Taal lake",
      details: ["No PSA population: a lake or other water"],
    });
  });
});

describe("MapLegend", () => {
  const render = (visibleLayers: MapLayerId[]) =>
    renderToStaticMarkup(<MapLegend visibleLayers={visibleLayers} />);

  it("shows nothing when no layer is shown", () => {
    expect(render([])).toBe("");
  });

  it("explains the population colours", () => {
    const html = render(["active-faults", "population"]);

    expect(html).toContain("Population density");
    expect(html).toContain("People per km², 2024 census");
    for (const tick of ["100", "250", "500", "1K", "5K", "20K"]) {
      expect(html).toContain(`>${tick}</span>`);
    }
    expect(html).toContain("20,000 people per km² or more");
    expect(html).toContain("Towns without map outlines");
    expect(html).toContain("Active fault");
  });

  it("explains the soil colours", () => {
    const html = render(["soil-types"]);

    for (const label of ["Clayey soils", "Loamy and sandy soils", "Mountain and rough land", "Other soils"]) {
      expect(html).toContain(label);
    }
    expect(html).toContain("Uncoloured: water, or no soil data");
    expect(html).not.toContain("Active fault");
    expect(html).not.toContain("Population density");
  });
});
