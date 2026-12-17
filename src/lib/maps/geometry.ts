import type { Feature, MultiPolygon, Polygon, Position } from "geojson";

/** [west, south, east, north] in degrees. */
export type Bounds = [number, number, number, number];

/** A shape with an area, in longitude/latitude: an outline or the radius circle. */
export type AreaFeature = Feature<Polygon | MultiPolygon>;

const EARTH_RADIUS_METERS = 6_371_008.8;

function polygonsOf(feature: AreaFeature): Position[][][] {
  return feature.geometry.type === "Polygon"
    ? [feature.geometry.coordinates]
    : feature.geometry.coordinates;
}

function ringBounds(ring: Position[]): Bounds {
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;
  for (const [x, y] of ring) {
    west = Math.min(west, x);
    south = Math.min(south, y);
    east = Math.max(east, x);
    north = Math.max(north, y);
  }
  return [west, south, east, north];
}

/** The smallest box around the shape. Empty shapes give west > east. */
export function getBounds(feature: AreaFeature): Bounds {
  // Each polygon's first ring is its outline; the others are holes inside it.
  return polygonsOf(feature)
    .map((polygon) => ringBounds(polygon[0] ?? []))
    .reduce<Bounds>(
      ([west, south, east, north], [w, s, e, n]) => [
        Math.min(west, w),
        Math.min(south, s),
        Math.max(east, e),
        Math.max(north, n),
      ],
      [Infinity, Infinity, -Infinity, -Infinity],
    );
}

/** Area in square degrees: only used to compare nearby polygons. */
function polygonArea(polygon: Position[][]) {
  const ringArea = (ring: Position[]) => {
    let sum = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      sum += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    }
    return Math.abs(sum) / 2;
  };
  const [outline = [], ...holes] = polygon;
  return holes.reduce((area, hole) => area - ringArea(hole), ringArea(outline));
}

/**
 * A point inside the shape's largest polygon: the middle of the widest stretch
 * of that polygon along the line through its middle latitude. The centre of
 * the bounding box is not enough: for MIMAROPA it lands in the sea.
 */
export function getInteriorPoint(feature: AreaFeature): [number, number] {
  let largest: Position[][] = [];
  let largestArea = -Infinity;
  for (const polygon of polygonsOf(feature)) {
    const area = polygonArea(polygon);
    if (area > largestArea) {
      largest = polygon;
      largestArea = area;
    }
  }

  const [west, south, east, north] = ringBounds(largest[0] ?? []);
  const latitude = (south + north) / 2;

  // Where the polygon's edges, holes included, cross that line. Between the
  // 1st and 2nd crossing is inside, between the 2nd and 3rd outside, and so on.
  const crossings: number[] = [];
  for (const ring of largest) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [x1, y1] = ring[j];
      const [x2, y2] = ring[i];
      if ((y1 <= latitude) !== (y2 <= latitude)) {
        crossings.push(x1 + ((latitude - y1) / (y2 - y1)) * (x2 - x1));
      }
    }
  }
  crossings.sort((a, b) => a - b);

  let longitude = (west + east) / 2;
  let widest = -Infinity;
  for (let i = 0; i + 1 < crossings.length; i += 2) {
    if (crossings[i + 1] - crossings[i] > widest) {
      widest = crossings[i + 1] - crossings[i];
      longitude = (crossings[i] + crossings[i + 1]) / 2;
    }
  }
  return [longitude, latitude];
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/**
 * The circle on the ground within `radiusMeters` of `center`
 * ([longitude, latitude]), as a polygon with `steps` sides.
 */
export function radiusCircle(
  center: [number, number],
  radiusMeters: number,
  steps = 128,
): Feature<Polygon> {
  const longitude = toRadians(center[0]);
  const latitude = toRadians(center[1]);
  const distance = radiusMeters / EARTH_RADIUS_METERS;

  const ring: Position[] = [];
  for (let i = 0; i < steps; i++) {
    // Counterclockwise, as GeoJSON expects for an outline.
    const bearing = (-2 * Math.PI * i) / steps;
    const pointLatitude = Math.asin(
      Math.sin(latitude) * Math.cos(distance) +
        Math.cos(latitude) * Math.sin(distance) * Math.cos(bearing),
    );
    const pointLongitude =
      longitude +
      Math.atan2(
        Math.sin(bearing) * Math.sin(distance) * Math.cos(latitude),
        Math.cos(distance) - Math.sin(latitude) * Math.sin(pointLatitude),
      );
    ring.push([toDegrees(pointLongitude), toDegrees(pointLatitude)]);
  }
  ring.push(ring[0]);

  return {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [ring] },
  };
}
