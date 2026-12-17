import fs from "node:fs";
import path from "node:path";
import { HISTORICAL_CATALOG_LOCATIONS, boundaryUrl } from "@/data/locations";
import { HISTORICAL_CATALOG_REGIONS } from "@/data/regions";
import { isInPhilippines } from "@/lib/maps/location-boundary";
import {
  MAX_LOCATION_RESULTS,
  createLocationSearch,
  describeLocation,
  formatLocationLabel,
} from "@/lib/maps/location-search";
import type {
  LocationLevel,
  LocationOption,
} from "@/lib/types/historical-catalog";

const PUBLIC_DIR = path.join(__dirname, "..", "..", "public");

const search = createLocationSearch(HISTORICAL_CATALOG_LOCATIONS);

function searchIds(query: string) {
  return search(query).map((location) => location.id);
}

function findLocation(id: string) {
  const location = HISTORICAL_CATALOG_LOCATIONS.find((item) => item.id === id);
  if (!location) throw new Error(`No location has the id ${id}`);
  return location;
}

/** Whether the file holds a real outline, by the same rule the map uses. */
function hasOutlineInPhilippines(location: LocationOption) {
  const file = path.join(PUBLIC_DIR, boundaryUrl(location));
  return isInPhilippines(JSON.parse(fs.readFileSync(file, "utf8")));
}

describe("location search", () => {
  it("lists the regions, in official order, when the query is blank", () => {
    expect(searchIds("   ")).toEqual(
      HISTORICAL_CATALOG_REGIONS.map((region) => region.id),
    );
  });

  it.each([
    // Regions: by name, designation, number or acronym.
    ["Davao Region", "davao-region-region-xi"],
    ["davao", "davao-region-region-xi"],
    ["Ilocos Region", "ilocos-region-region-i"],
    ["region xi", "davao-region-region-xi"],
    ["Region 11", "davao-region-region-xi"],
    ["calab", "calabarzon-region-iv-a"],
    ["Region IV-A", "calabarzon-region-iv-a"],
    ["4b", "mimaropa-region-iv-b"],
    ["NCR", "national-capital-region"],
    ["metro manila", "national-capital-region"],
    ["car", "cordillera-administrative-region-car"],
    ["BARMM", "autonomous-region-of-muslim-mindanao-armm"],
    // Provinces, including by their current name.
    ["cebu", "central-visayas-region-vii.cebu"],
    ["davao del sur", "davao-region-region-xi.davao-del-sur"],
    ["davao de oro", "davao-region-region-xi.compostela-valley"],
    // Cities and municipalities.
    ["davao city", "davao-region-region-xi.davao-del-sur.davao-city"],
    ["cebu city", "central-visayas-region-vii.cebu.cebu-city"],
    ["quezon city", "national-capital-region.metropolitan-manila.quezon-city"],
    ["manila", "national-capital-region.metropolitan-manila.manila"],
    ["pateros", "national-capital-region.metropolitan-manila.pateros"],
    ["las piñas", "national-capital-region.metropolitan-manila.las-pias"],
    ["las pinas", "national-capital-region.metropolitan-manila.las-pias"],
    ["caloocan", "national-capital-region.metropolitan-manila.kalookan-city"],
  ])("puts the right place first for %p", (query, expectedId) => {
    expect(searchIds(query)[0]).toBe(expectedId);
  });

  it("finds a province and its namesake city, not every town in the province", () => {
    expect(searchIds("batangas")).toEqual([
      "calabarzon-region-iv-a.batangas",
      "calabarzon-region-iv-a.batangas.batangas-city",
    ]);
  });

  it("narrows a common town name by its province or region", () => {
    expect(searchIds("san jose tarlac")).toEqual([
      "central-luzon-region-iii.tarlac.san-jose",
    ]);
    expect(searchIds("san jose central luzon")).toEqual([
      "central-luzon-region-iii.bulacan.san-jose-del-monte-city",
      "central-luzon-region-iii.nueva-ecija.san-jose-city",
      "central-luzon-region-iii.tarlac.san-jose",
    ]);
  });

  it("ranks exact names first, then whole words, then word starts", () => {
    // Only places with a boundary, so that fixing the data's placeholder
    // files (more San Joses) does not break this test.
    const names = search("san jose")
      .filter((location) => location.hasBoundary)
      .map((location) => location.name);
    const exactMatches = names.filter((name) => name === "San Jose").length;

    expect(exactMatches).toBeGreaterThan(0);
    expect(names).toEqual([
      ...Array(exactMatches).fill("San Jose"),
      "San Jose del Monte City",
      "San Jose City",
      "San Jose de Buan",
      "Jose Abad Santos",
      "Santa Josefa",
    ]);
  });

  it("lists places it can highlight before places without a boundary", () => {
    const [region] = HISTORICAL_CATALOG_LOCATIONS;
    const town = (id: string, name: string, hasBoundary: boolean) => ({
      id,
      level: "city" as const,
      name,
      keywords: [],
      parents: [region],
      hasBoundary,
    });
    const searchTowns = createLocationSearch([
      town("placeholder", "San Jose", false),
      town("outline", "San Jose", true),
      town("longer-name", "San Jose City", true),
    ]);

    expect(searchTowns("san jose").map((location) => location.id)).toEqual([
      "outline",
      "longer-name",
      "placeholder",
    ]);
  });

  it("ranks an exact name first, then the same word in other names", () => {
    expect(searchIds("manila")).toEqual([
      "national-capital-region.metropolitan-manila.manila",
      "national-capital-region",
      "national-capital-region.metropolitan-manila",
    ]);
  });

  it("ranks whole-word matches above word prefixes", () => {
    expect(searchIds("region 1")).toEqual([
      "ilocos-region-region-i",
      "northern-mindanao-region-x",
      "davao-region-region-xi",
      "soccsksargen-region-xii",
      "caraga-region-xiii",
    ]);
  });

  it("keeps list order between equally good matches", () => {
    expect(searchIds("visayas")).toEqual([
      "western-visayas-region-vi",
      "central-visayas-region-vii",
      "eastern-visayas-region-viii",
    ]);
  });

  it("ignores case, accents and punctuation", () => {
    expect(searchIds("  DÁVAO,  región! ")[0]).toBe("davao-region-region-xi");
    expect(searchIds("LAS PIÑAS")).toEqual(searchIds("las pinas"));
  });

  it("requires every word of the query to match", () => {
    expect(searchIds("davao ilocos")).toEqual([]);
    expect(searchIds("atlantis")).toEqual([]);
  });

  it(`returns at most ${MAX_LOCATION_RESULTS} places`, () => {
    expect(search("a")).toHaveLength(MAX_LOCATION_RESULTS);
  });
});

describe("location labels", () => {
  it("labels a region with its designation", () => {
    const region = findLocation("davao-region-region-xi");

    expect(formatLocationLabel(region)).toBe("Davao Region (Region XI)");
    expect(describeLocation(region)).toBe("Region XI");
  });

  it("describes a province by its region", () => {
    const province = findLocation("calabarzon-region-iv-a.batangas");

    expect(formatLocationLabel(province)).toBe("Batangas");
    expect(describeLocation(province)).toBe("Province · CALABARZON");
  });

  it("labels a city with its province, so towns that share a name can be told apart", () => {
    const city = findLocation("central-luzon-region-iii.tarlac.san-jose");

    expect(formatLocationLabel(city)).toBe("San Jose, Tarlac");
    expect(describeLocation(city)).toBe("Tarlac, Central Luzon");
  });

  it("says when the map has no boundary to highlight", () => {
    const city = {
      ...findLocation("central-luzon-region-iii.tarlac.san-jose"),
      hasBoundary: false,
    };

    expect(describeLocation(city)).toBe("No boundary data · Tarlac, Central Luzon");
  });

  it("restores the ñ the boundary data dropped", () => {
    expect(
      findLocation("national-capital-region.metropolitan-manila.las-pias").name,
    ).toBe("Las Piñas");
  });
});

describe("HISTORICAL_CATALOG_LOCATIONS", () => {
  const FOLDERS: [LocationLevel, string][] = [
    ["region", "geojson_region"],
    ["province", "geojson_province"],
    ["city", "geojson_city"],
  ];

  it("gives every location its own id", () => {
    const ids = HISTORICAL_CATALOG_LOCATIONS.map((location) => location.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  // Fails when boundary files are added, removed or renamed without updating
  // location-index.json, or when a region is missing from src/data/regions.ts.
  it.each(FOLDERS)(
    "has exactly one %s for each boundary file in %s",
    (level, folder) => {
      const files = fs
        .readdirSync(path.join(PUBLIC_DIR, "geo-locations", folder))
        .filter((file) => file.endsWith(".geo.json"))
        .map((file) => `/geo-locations/${folder}/${file}`)
        .sort();
      const urls = HISTORICAL_CATALOG_LOCATIONS.filter(
        (location) => location.level === level,
      )
        .map(boundaryUrl)
        .sort();

      expect(urls).toEqual(files);
    },
  );

  // Fails when a placeholder file is replaced by a real outline (or the other
  // way round) without updating withoutBoundary in location-index.json.
  it("marks exactly the places whose boundary file has no outline in the Philippines", () => {
    const mismatched = HISTORICAL_CATALOG_LOCATIONS.filter(
      (location) => location.hasBoundary !== hasOutlineInPhilippines(location),
    ).map((location) => location.id);

    expect(mismatched).toEqual([]);
  });

  it.each(
    HISTORICAL_CATALOG_LOCATIONS.filter(
      (location) => location.level === "region",
    ).map((region) => [region.id, region] as const),
  )("matches the region_name inside %s", (_id, region) => {
    const file = path.join(PUBLIC_DIR, boundaryUrl(region));
    const geojson = JSON.parse(fs.readFileSync(file, "utf8"));

    // NCR's file has no designation in brackets, so allow the bare name.
    expect([formatLocationLabel(region), region.name]).toContain(
      geojson.properties.region_name,
    );
  });
});
