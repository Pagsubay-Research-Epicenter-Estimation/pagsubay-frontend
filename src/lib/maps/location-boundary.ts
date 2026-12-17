import type { Feature, MultiPolygon, Polygon } from "geojson";
import { boundaryUrl } from "@/data/locations";
import { getBounds, type Bounds } from "@/lib/maps/geometry";
import type { LocationOption } from "@/lib/types/historical-catalog";

/** A location's outline as its boundary file stores it, in longitude/latitude. */
export type Boundary = Feature<Polygon | MultiPolygon>;

/** Around the Philippines, with room for Batanes, Kalayaan and Tawi-Tawi. */
export const PHILIPPINES_BOUNDS: Bounds = [114, 4, 128, 22];

/**
 * Whether the outline lies wholly in the Philippines. Some boundary files hold
 * a placeholder square in the Atlantic instead of an outline.
 */
export function isInPhilippines(boundary: Boundary) {
  const [west, south, east, north] = getBounds(boundary);
  const [minWest, minSouth, maxEast, maxNorth] = PHILIPPINES_BOUNDS;
  return (
    west <= east &&
    west >= minWest &&
    south >= minSouth &&
    east <= maxEast &&
    north <= maxNorth
  );
}

function isBoundary(json: unknown): json is Boundary {
  const feature = json as Partial<Boundary> | null;
  return (
    feature?.type === "Feature" &&
    (feature.geometry?.type === "Polygon" ||
      feature.geometry?.type === "MultiPolygon")
  );
}

const boundaryRequests = new Map<string, Promise<Boundary>>();

/**
 * Fetches a location's boundary from /public. Each location is fetched once;
 * a failed request is forgotten so it can be retried.
 */
export function loadBoundary(location: LocationOption) {
  const cached = boundaryRequests.get(location.id);
  if (cached) return cached;

  const url = boundaryUrl(location);
  const request = fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`GET ${url} failed with status ${response.status}`);
      }
      return response.json() as Promise<unknown>;
    })
    .then((json) => {
      if (!isBoundary(json)) {
        throw new Error(`${url} has no boundary geometry`);
      }
      // Never send the map to a placeholder.
      if (!isInPhilippines(json)) {
        throw new Error(`${url} has no boundary in the Philippines`);
      }
      return json;
    });

  boundaryRequests.set(location.id, request);
  request.catch(() => boundaryRequests.delete(location.id));
  return request;
}
