import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import PlaceInfoPanel from "@/components/features/placeInfoPanel";
import { HISTORICAL_CATALOG_LOCATIONS } from "@/data/locations";
import { usePlaceInfo } from "@/lib/queries/population-queries";
import {
  fetchPlaceInfo,
  populationUrl,
} from "@/lib/services/population-service";
import type { LocationLevel, LocationOption } from "@/lib/types/historical-catalog";
import type { PlaceInfo } from "@/lib/types/population";

jest.mock("@/lib/queries/population-queries", () => ({ usePlaceInfo: jest.fn() }));

const PUBLIC_DIR = path.join(__dirname, "..", "..", "public");

/**
 * Places on the map the PSA doesn't list: lakes the boundary data has as
 * towns, and a stray copy of Southern Leyte's Hinunangan under Quezon.
 */
const WITHOUT_DATA = [
  "autonomous-region-of-muslim-mindanao-armm.lanao-del-sur.dapao-lake",
  "autonomous-region-of-muslim-mindanao-armm.lanao-del-sur.lanao-lake",
  "bicol-region-region-v.camarines-sur.bato-lake",
  "bicol-region-region-v.camarines-sur.buhi-lake",
  "calabarzon-region-iv-a.batangas.taal-lake",
  "calabarzon-region-iv-a.laguna.kalibato-lake",
  "calabarzon-region-iv-a.laguna.laguna-lake",
  "calabarzon-region-iv-a.laguna.palakpakin-lake",
  "calabarzon-region-iv-a.laguna.sampaloc-lake",
  "calabarzon-region-iv-a.laguna.waterbody",
  "calabarzon-region-iv-a.quezon.hinunangan",
  "caraga-region-xiii.surigao-del-norte.mainit-lake",
  "central-visayas-region-vii.cebu.danao-lake",
  "ilocos-region-region-i.ilocos-norte.paoay-lake",
  "mimaropa-region-iv-b.oriental-mindoro.naujan-lake",
  "soccsksargen-region-xii.sultan-kudarat.buluan-lake",
  "zamboanga-peninsula-region-ix.zamboanga-del-sur.lakewood-lake",
];

function findLocation(id: string) {
  const location = HISTORICAL_CATALOG_LOCATIONS.find((item) => item.id === id);
  if (!location) throw new Error(`No location has the id ${id}`);
  return location;
}

function readPlaceInfo(location: LocationOption): PlaceInfo | null {
  const file = path.join(PUBLIC_DIR, populationUrl(location));
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
}

const latestCount = (place: { population: { count: number | null }[] }) =>
  place.population.at(-1)?.count ?? null;

describe("population files", () => {
  const files = HISTORICAL_CATALOG_LOCATIONS.map((location) => ({
    location,
    info: readPlaceInfo(location),
  }));
  const withData = files.filter(
    (file): file is { location: LocationOption; info: PlaceInfo } =>
      file.info !== null,
  );

  it("has a file for every place on the map that the PSA lists", () => {
    const missing = files
      .filter((file) => !file.info)
      .map((file) => file.location.id)
      .sort();

    expect(missing).toEqual([...WITHOUT_DATA].sort());
  });

  // Fails when locations are renamed or removed without their files.
  it("has no file for a place the map doesn't have", () => {
    const levels: LocationLevel[] = ["region", "province", "city"];
    const onDisk = levels
      .flatMap((level) =>
        fs
          .readdirSync(path.join(PUBLIC_DIR, "population", level))
          .map((file) => `/population/${level}/${file}`),
      )
      .sort();

    expect(onDisk).toEqual(
      withData.map((file) => populationUrl(file.location)).sort(),
    );
  });

  it("gives every place one PSA record with a 2024 census count", () => {
    const editions = new Set(withData.map((file) => file.info.edition));
    const malformed = withData
      .filter(
        ({ info }) =>
          !/^\d{10}$/.test(info.code) ||
          !info.name ||
          info.population.at(-1)?.year !== 2024 ||
          latestCount(info) === null,
      )
      .map((file) => file.location.id);

    expect(editions).toEqual(new Set(["Q3_2026"]));
    expect(malformed).toEqual([]);
  });

  it("uses each PSA record once, except NCR's for both NCR and Metro Manila", () => {
    const placesByCode = new Map<string, string[]>();
    for (const { location, info } of withData) {
      placesByCode.set(info.code, [
        ...(placesByCode.get(info.code) ?? []),
        location.id,
      ]);
    }
    const shared = [...placesByCode].filter(([, ids]) => ids.length > 1);

    expect(shared).toEqual([
      [
        "1300000000",
        ["national-capital-region", "national-capital-region.metropolitan-manila"],
      ],
    ]);
  });

  it.each([
    ["davao-region-region-xi.davao-del-sur.davao-city", "City of Davao"],
    ["national-capital-region.metropolitan-manila.kalookan-city", "City of Caloocan"],
    ["national-capital-region.metropolitan-manila.las-pias", "City of Las Piñas"],
    ["calabarzon-region-iv-a.laguna.los-baos", "Los Baños"],
    ["calabarzon-region-iv-a.batangas.mataas-na-kahoy", "Mataasnakahoy"],
    ["central-luzon-region-iii.pampanga.santo-tomas", "Sto. Tomas"],
    ["soccsksargen-region-xii.south-cotabato.lake-sebu", "Lake Sebu"],
    // Renamed or spelled differently, matched by hand or by former name.
    ["central-visayas-region-vii.bohol.jetafe", "Getafe"],
    ["davao-region-region-xi.davao-del-norte.san-isidro", "Sawata"],
    ["davao-region-region-xi.davao-del-norte.samal-city", "Island Garden City of Samal"],
    ["mimaropa-region-iv-b.palawan.rizal", "Dr. Jose P. Rizal"],
    ["autonomous-region-of-muslim-mindanao-armm.lanao-del-sur.bumbaran", "Amai Manabilang"],
    // A current name beats another town's former one.
    ["autonomous-region-of-muslim-mindanao-armm.lanao-del-sur.maguing", "Maguing"],
    ["autonomous-region-of-muslim-mindanao-armm.lanao-del-sur.lumba-bayabao", "Lumba-Bayabao"],
    // Provinces and regions that have changed since the boundary data.
    ["davao-region-region-xi.compostela-valley", "Davao de Oro"],
    ["national-capital-region.metropolitan-manila", "National Capital Region (NCR)"],
    ["autonomous-region-of-muslim-mindanao-armm", "Bangsamoro Autonomous Region In Muslim Mindanao (BARMM)"],
  ])("matches %s to the PSA's %p", (id, name) => {
    expect(readPlaceInfo(findLocation(id))?.name).toBe(name);
  });

  // Fails when a file lists the wrong places, e.g. Manila without the
  // barangays under its districts.
  it("lists places that add up to the place's own count", () => {
    // The PSA's own figures: Calaca's 39 barangays add up to 637 fewer.
    const knownGaps = ["calabarzon-region-iv-a.batangas.calaca"];
    const mismatched = withData
      .filter(({ info }) => info.places.length > 0)
      .filter(
        ({ info }) =>
          info.places.reduce((sum, place) => sum + (latestCount(place) ?? 0), 0) !==
          latestCount(info),
      )
      .map((file) => file.location.id);

    expect(mismatched).toEqual(knownGaps);
  });

  it("names Manila's district for each of its barangays", () => {
    const manila = readPlaceInfo(
      findLocation("national-capital-region.metropolitan-manila.manila"),
    );

    expect(manila?.places).toHaveLength(897);
    expect(manila?.places.every((place) => place.district)).toBe(true);
  });

  it("explains every figure the PSA qualifies, with a note", () => {
    const unexplained = withData
      .filter(({ info }) => info.population.some((count) => count.remark))
      .filter(({ info }) => !info.note)
      .map((file) => file.location.id);

    expect(unexplained).toEqual([]);
    expect(
      readPlaceInfo(findLocation("central-visayas-region-vii.cebu"))?.note,
    ).toBe(
      "Doesn't count City of Cebu, City of Lapu-Lapu and City of Mandaue: PSA counts highly urbanized cities on their own.",
    );
  });
});

describe("fetchPlaceInfo", () => {
  const davaoCity = findLocation("davao-region-region-xi.davao-del-sur.davao-city");

  afterEach(() => jest.restoreAllMocks());

  it("fetches the place's file from public/population", async () => {
    const info = { name: "City of Davao" };
    const fetchMock = jest
      .spyOn(global, "fetch")
      .mockResolvedValue(new Response(JSON.stringify(info), { status: 200 }));

    await expect(fetchPlaceInfo(davaoCity)).resolves.toEqual(info);
    expect(fetchMock).toHaveBeenCalledWith(
      "/population/city/davao-region-region-xi.davao-del-sur.davao-city.json",
      { signal: undefined },
    );
  });

  it("gives null for a place without a file, such as a lake", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue(new Response("", { status: 404 }));

    await expect(
      fetchPlaceInfo(findLocation("calabarzon-region-iv-a.batangas.taal-lake")),
    ).resolves.toBeNull();
  });

  it("fails on other errors, so they can be retried", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue(new Response("", { status: 500 }));

    await expect(fetchPlaceInfo(davaoCity)).rejects.toThrow("status 500");
  });
});

describe("PlaceInfoPanel", () => {
  function renderPanel(location: LocationOption, query: Record<string, unknown>) {
    jest.mocked(usePlaceInfo).mockReturnValue({
      data: undefined,
      isPending: false,
      isError: false,
      refetch: jest.fn(),
      ...query,
    } as unknown as ReturnType<typeof usePlaceInfo>);
    return renderToStaticMarkup(
      <PlaceInfoPanel location={location} onClose={jest.fn()} />,
    );
  }

  it("shows a city's populations, details and barangays", () => {
    const location = findLocation("davao-region-region-xi.davao-del-sur.davao-city");
    const html = renderPanel(location, { data: readPlaceInfo(location) });

    expect(html).toContain("City of Davao");
    expect(html).toContain("Highly urbanized city · Region XI (Davao Region)");
    expect(html).toContain("1,848,947");
    expect(html).toContain("1,632,991");
    expect(html).toContain("1130700000");
    expect(html).toContain("Barangays (182)");
    expect(html).toContain("Source: Philippine Statistics Authority, PSGC Q3 2026");
  });

  it("shows the note on a place whose outline and figures differ", () => {
    const location = findLocation("autonomous-region-of-muslim-mindanao-armm");
    const html = renderPanel(location, { data: readPlaceInfo(location) });

    expect(html).toContain("The map&#x27;s outline is the former ARMM.");
    expect(html).toContain("Provinces and other areas (6)");
  });

  it("says when the PSA has no data for the place", () => {
    const html = renderPanel(
      findLocation("calabarzon-region-iv-a.batangas.taal-lake"),
      { data: null },
    );

    expect(html).toContain("The PSA has no data for Taal lake, Batangas.");
  });

  it("shows loading, then a way to retry a failed load", () => {
    const location = findLocation("davao-region-region-xi");

    expect(renderPanel(location, { isPending: true })).toContain(
      "Loading Davao Region (Region XI)",
    );
    const failed = renderPanel(location, { isError: true });
    expect(failed).toContain("load the PSA data for Davao Region (Region XI)");
    expect(failed).toContain("Try again");
  });
});
