import fs from "node:fs";
import path from "node:path";
import type { Position } from "geojson";
import { HISTORICAL_CATALOG_LOCATIONS, boundaryUrl } from "@/data/locations";
import {
  getBounds,
  getInteriorPoint,
  radiusCircle,
  type AreaFeature,
} from "@/lib/maps/geometry";

const PUBLIC_DIR = path.join(__dirname, "..", "..", "public");

function polygon(...rings: Position[][]): AreaFeature {
  return {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: rings },
  };
}

function multiPolygon(...polygons: Position[][][]): AreaFeature {
  return {
    type: "Feature",
    properties: {},
    geometry: { type: "MultiPolygon", coordinates: polygons },
  };
}

/** Even-odd point-in-polygon test over every ring, holes included. */
function contains(feature: AreaFeature, [x, y]: [number, number]) {
  const polygons =
    feature.geometry.type === "Polygon"
      ? [feature.geometry.coordinates]
      : feature.geometry.coordinates;
  let inside = false;
  for (const ring of polygons.flat()) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
  }
  return inside;
}

/** Great-circle distance in meters. */
function distance([lon1, lat1]: Position, [lon2, lat2]: Position) {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(toRadians(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(toRadians(lon2 - lon1) / 2) ** 2;
  return 2 * 6_371_008.8 * Math.asin(Math.sqrt(a));
}

const square = (west: number, south: number, size: number): Position[] => [
  [west, south],
  [west + size, south],
  [west + size, south + size],
  [west, south + size],
  [west, south],
];

describe("getBounds", () => {
  it("covers every polygon and ignores holes", () => {
    const shape = multiPolygon(
      [square(120, 10, 2), square(120.5, 10.5, 1)],
      [square(124, 7, 1)],
    );

    expect(getBounds(shape)).toEqual([120, 7, 125, 12]);
  });

  it("gives west > east for an empty shape", () => {
    const [west, , east] = getBounds(multiPolygon());

    expect(west).toBeGreaterThan(east);
  });
});

describe("getInteriorPoint", () => {
  it("stays inside a U shape, whose bounding-box centre is outside", () => {
    const u = polygon([
      [0, 0],
      [3, 0],
      [3, 3],
      [2, 3],
      [2, 1],
      [1, 1],
      [1, 3],
      [0, 3],
      [0, 0],
    ]);

    expect(contains(u, [1.5, 1.5])).toBe(false);
    expect(contains(u, getInteriorPoint(u))).toBe(true);
  });

  it("avoids a hole in the middle", () => {
    const ring = polygon(square(0, 0, 3), square(1, 1, 1));

    expect(contains(ring, getInteriorPoint(ring))).toBe(true);
  });

  it("picks the largest island", () => {
    const islands = multiPolygon([square(0, 0, 1)], [square(5, 5, 3)]);
    const [x, y] = getInteriorPoint(islands);

    expect(x).toBeGreaterThan(5);
    expect(y).toBeGreaterThan(5);
  });

  it.each(
    HISTORICAL_CATALOG_LOCATIONS.filter(
      (location) => location.level !== "city",
    ).map((location) => [location.id, location] as const),
  )("lands inside %s", (_id, location) => {
    const file = path.join(PUBLIC_DIR, boundaryUrl(location));
    const boundary: AreaFeature = JSON.parse(fs.readFileSync(file, "utf8"));

    expect(contains(boundary, getInteriorPoint(boundary))).toBe(true);
  });
});

describe("radiusCircle", () => {
  const center: [number, number] = [121.06, 14.6];
  const ring = radiusCircle(center, 15_000).geometry.coordinates[0];

  it("is a closed ring", () => {
    expect(ring).toHaveLength(129);
    expect(ring[ring.length - 1]).toEqual(ring[0]);
  });

  it("keeps every point the radius away from the centre on the ground", () => {
    for (const point of ring) {
      expect(distance(center, point)).toBeCloseTo(15_000, 3);
    }
  });
});
