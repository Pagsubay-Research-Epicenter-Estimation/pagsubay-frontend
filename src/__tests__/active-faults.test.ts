import fs from "node:fs";
import path from "node:path";
import type { FeatureCollection, LineString } from "geojson";
import { ACTIVE_FAULTS_URL, describeFault } from "@/lib/maps/active-faults";
import { PHILIPPINES_BOUNDS } from "@/lib/maps/location-boundary";

const PUBLIC_DIR = path.join(__dirname, "..", "..", "public");

describe("active faults file", () => {
  const faults: FeatureCollection = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, ACTIVE_FAULTS_URL), "utf8"),
  );

  // Fails if the file is swapped for GEM's whole-world file, or for one
  // without names to show.
  it("holds named fault lines, all within the Philippines", () => {
    const [west, south, east, north] = PHILIPPINES_BOUNDS;
    const points = faults.features.flatMap(
      (fault) => (fault.geometry as LineString).coordinates,
    );

    expect(faults.features.length).toBeGreaterThan(100);
    expect(new Set(faults.features.map((fault) => fault.geometry.type))).toEqual(
      new Set(["LineString"]),
    );
    expect(
      faults.features.filter(
        (fault) => describeFault(fault.properties).name === "Unnamed fault",
      ),
    ).toEqual([]);
    expect(
      points.filter(
        ([lon, lat]) => lon < west || lon > east || lat < south || lat > north,
      ),
    ).toEqual([]);
  });
});

describe("describeFault", () => {
  it("gives a fault's name and how it moves", () => {
    expect(
      describeFault({ name: "West Panay Fault", slip_type: "Sinistral-Reverse" }),
    ).toEqual({ name: "West Panay Fault", movement: "Sinistral-Reverse" });
  });

  it("leaves out a movement the data does not give", () => {
    expect(describeFault({ name: "Lubao Fault" }).movement).toBeNull();
    expect(describeFault({ name: "Lubao Fault", slip_type: "None" }).movement).toBeNull();
  });

  it("calls a fault without a name an unnamed fault", () => {
    expect(describeFault(null).name).toBe("Unnamed fault");
  });
});
