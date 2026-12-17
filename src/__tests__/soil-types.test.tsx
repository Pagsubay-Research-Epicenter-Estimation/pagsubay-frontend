import fs from "node:fs";
import path from "node:path";
import type { FeatureCollection } from "geojson";
import { renderToStaticMarkup } from "react-dom/server";
import PlaceInfoPanel from "@/components/features/placeInfoPanel";
import { formatPercent } from "@/components/features/placeSoilTypes";
import { HISTORICAL_CATALOG_LOCATIONS } from "@/data/locations";
import {
  describeSoilArea,
  SOIL_GROUP_NAMES,
  SOIL_MAP_CLASSES,
  soilMapClass,
} from "@/lib/maps/soil-types";
import { usePlaceSoils } from "@/lib/queries/soil-queries";
import { fetchPlaceSoils, soilTypesUrl } from "@/lib/services/soil-service";
import type { LocationLevel, LocationOption } from "@/lib/types/historical-catalog";
import type { PlaceSoils } from "@/lib/types/soil";

jest.mock("@/lib/queries/soil-queries", () => ({ usePlaceSoils: jest.fn() }));

const PUBLIC_DIR = path.join(__dirname, "..", "..", "public");
const ZONES = ["Highlands", "Uplands", "Lowlands"];

function findLocation(id: string) {
  const location = HISTORICAL_CATALOG_LOCATIONS.find((item) => item.id === id);
  if (!location) throw new Error(`No location has the id ${id}`);
  return location;
}

function readPlaceSoils(location: LocationOption): PlaceSoils | null {
  const file = path.join(PUBLIC_DIR, soilTypesUrl(location));
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
}

const sum = (shares: { percent: number }[]) =>
  shares.reduce((total, share) => total + share.percent, 0);

describe("soil files", () => {
  const files = HISTORICAL_CATALOG_LOCATIONS.map((location) => ({
    location,
    soils: readPlaceSoils(location),
  }));
  const withData = files.filter(
    (file): file is { location: LocationOption; soils: PlaceSoils } =>
      file.soils !== null,
  );

  it("has a file for every place with an outline, and none for the rest", () => {
    const misfiled = files
      .filter((file) => file.location.hasBoundary !== (file.soils !== null))
      .map((file) => file.location.id);

    expect(misfiled).toEqual([]);
  });

  // Fails when locations are renamed or removed without their files.
  it("has no file for a place the map doesn't have", () => {
    const levels: LocationLevel[] = ["region", "province", "city"];
    const onDisk = levels
      .flatMap((level) =>
        fs
          .readdirSync(path.join(PUBLIC_DIR, "soil-types", level))
          .map((file) => `/soil-types/${level}/${file}`),
      )
      .sort();

    expect(onDisk).toEqual(withData.map((file) => soilTypesUrl(file.location)).sort());
  });

  // Each share is rounded to 0.1, so totals may be off by a few tenths.
  // Zones may fall short: Lava flow, on Mayon, has none.
  it("accounts for each place's whole area", () => {
    const offTotal = withData
      .filter(({ soils }) => {
        const groups = sum(soils.groups);
        const listed = sum(soils.soils) + (soils.otherSoils?.percent ?? 0);
        return (
          Math.abs(groups + soils.waterPercent + soils.unmappedPercent - 100) > 0.5 ||
          Math.abs(groups - listed) > 0.5 ||
          sum(soils.zones) - groups > 0.5
        );
      })
      .map((file) => file.location.id);

    expect(offTotal).toEqual([]);
  });

  it("lists soils largest first, each named, grouped and zoned", () => {
    const malformed = withData
      .filter(
        ({ soils }) =>
          soils.soils.some(
            (soil, i) =>
              !soil.description ||
              !soil.series ||
              !(soil.group in SOIL_GROUP_NAMES) ||
              (soil.zone !== undefined && !ZONES.includes(soil.zone)) ||
              soil.percent <= 0 ||
              (i > 0 && soil.percent > soils.soils[i - 1].percent),
          ) || soils.groups.some(({ group }) => !(group in SOIL_GROUP_NAMES)),
      )
      .map((file) => file.location.id);

    expect(malformed).toEqual([]);
  });

  it.each([
    ["central-visayas-region-vii.cebu", "Faraon clay", 26.2],
    ["davao-region-region-xi.davao-del-sur.davao-city", "Tugbok clay", 34.9],
    ["national-capital-region.metropolitan-manila.pateros", "Quingua silt loam", 35.1],
    ["calabarzon-region-iv-a.batangas.taal-lake", "Taal loam", 3.6],
  ])("gives %s's largest soil as %p", (id, description, percent) => {
    expect(readPlaceSoils(findLocation(id))?.soils[0]).toMatchObject({
      description,
      percent,
    });
  });

  it("measures water, and land the soil map leaves out", () => {
    expect(
      readPlaceSoils(findLocation("calabarzon-region-iv-a.batangas.taal-lake"))
        ?.waterPercent,
    ).toBe(93.5);
    // The soil map stops short of Batanes.
    expect(
      readPlaceSoils(findLocation("cagayan-valley-region-ii.batanes.basco")),
    ).toMatchObject({ soils: [], waterPercent: 73.3, unmappedPercent: 26.7 });
  });
});

describe("soil map", () => {
  const soilMap: FeatureCollection = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, "soil-types", "soil-map.geojson"), "utf8"),
  );

  it("names, groups and zones every area, and leaves out water", () => {
    const malformed = soilMap.features.filter(
      ({ properties, geometry }) =>
        !/Polygon$/.test(geometry.type) ||
        typeof properties?.description !== "string" ||
        typeof properties.series !== "string" ||
        !(properties.group in SOIL_GROUP_NAMES) ||
        (properties.zone !== undefined && !ZONES.includes(properties.zone)) ||
        /water/i.test(properties.description),
    );

    expect(soilMap.features).toHaveLength(537);
    expect(malformed).toEqual([]);
  });
});

describe("soil map classes", () => {
  it("puts each texture group in one class", () => {
    const groups = SOIL_MAP_CLASSES.flatMap((mapClass) => mapClass.groups).sort();

    expect(groups).toEqual(Object.keys(SOIL_GROUP_NAMES).sort());
    expect(soilMapClass("clay-loam").label).toBe("Clayey soils");
    expect(soilMapClass("sand").label).toBe("Loamy and sandy soils");
    expect(soilMapClass("wet").label).toBe("Other soils");
  });

  it("describes a clicked soil by its name, texture and zone", () => {
    expect(
      describeSoilArea({ description: "Faraon clay", group: "clay", zone: "Uplands" }),
    ).toEqual({ title: "Faraon clay", details: ["Clay · Uplands"] });
    expect(describeSoilArea({ description: "Hydrosol", group: "wet" })).toEqual({
      title: "Hydrosol",
      details: ["Wet soil"],
    });
  });
});

describe("fetchPlaceSoils", () => {
  const davaoCity = findLocation("davao-region-region-xi.davao-del-sur.davao-city");

  afterEach(() => jest.restoreAllMocks());

  it("fetches the place's file from public/soil-types", async () => {
    const soils = { soils: [] };
    const fetchMock = jest
      .spyOn(global, "fetch")
      .mockResolvedValue(new Response(JSON.stringify(soils), { status: 200 }));

    await expect(fetchPlaceSoils(davaoCity)).resolves.toEqual(soils);
    expect(fetchMock).toHaveBeenCalledWith(
      "/soil-types/city/davao-region-region-xi.davao-del-sur.davao-city.json",
      { signal: undefined },
    );
  });

  it("gives null for a place without an outline", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue(new Response("", { status: 404 }));

    await expect(fetchPlaceSoils(davaoCity)).resolves.toBeNull();
  });

  it("fails on other errors, so they can be retried", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue(new Response("", { status: 500 }));

    await expect(fetchPlaceSoils(davaoCity)).rejects.toThrow("status 500");
  });
});

describe("formatPercent", () => {
  it("keeps one decimal, and names shares too small to show", () => {
    expect(formatPercent(34.9)).toBe("34.9%");
    expect(formatPercent(14)).toBe("14.0%");
    expect(formatPercent(0)).toBe("under 0.1%");
  });
});

describe("PlaceInfoPanel's Soil types tab", () => {
  function renderSoilTab(location: LocationOption, query: Record<string, unknown>) {
    jest.mocked(usePlaceSoils).mockReturnValue({
      data: undefined,
      isPending: false,
      isError: false,
      refetch: jest.fn(),
      ...query,
    } as unknown as ReturnType<typeof usePlaceSoils>);
    return renderToStaticMarkup(
      <PlaceInfoPanel location={location} onClose={jest.fn()} initialTab="soil-types" />,
    );
  }

  it("shows a city's soil groups, landscape and soils", () => {
    const location = findLocation("davao-region-region-xi.davao-del-sur.davao-city");
    const html = renderSoilTab(location, { data: readPlaceSoils(location) });

    // Clay 40.4 and clay loam 25.8 make one class.
    expect(html).toContain("Clayey soils");
    expect(html).toContain("66.2%");
    expect(html).toContain("Mountain and rough land");
    expect(html).toContain("Highlands 50.3% · Uplands 37.0% · Lowlands 12.1%");
    expect(html).toContain("Tugbok clay");
    expect(html).toContain("Clay · Uplands");
    expect(html).toContain("Soil types (9)");
    expect(html).toContain("1 smaller soil");
    expect(html).toContain("under 0.1%");
    expect(html).toContain("Source: PhilSoilSeries soil map");
  });

  it("says when the soil map has nothing for the place", () => {
    const location = findLocation("cagayan-valley-region-ii.batanes.basco");
    const html = renderSoilTab(location, { data: readPlaceSoils(location) });

    expect(html).toContain("The soil map has no data for Basco.");
    expect(html).not.toContain("Soil groups");
  });

  it("says when the place has no outline to measure", () => {
    const html = renderSoilTab(findLocation("davao-region-region-xi"), { data: null });

    expect(html).toContain("No soil data for Davao Region (Region XI)");
  });

  it("shows loading, then a way to retry a failed load", () => {
    const location = findLocation("davao-region-region-xi");

    expect(renderSoilTab(location, { isPending: true })).toContain(
      "Loading the soils of Davao Region (Region XI)",
    );
    const failed = renderSoilTab(location, { isError: true });
    expect(failed).toContain("load the soil data for Davao Region (Region XI)");
    expect(failed).toContain("Try again");
  });
});
