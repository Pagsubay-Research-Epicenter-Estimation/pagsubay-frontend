import type { LocationOption } from "@/lib/types/historical-catalog";
import type { PlaceSoils } from "@/lib/types/soil";

/*
 * public/soil-types holds the soil map the app draws and the soils of each
 * place, both made once from the PhilSoilSeries shapefile beside them: 539
 * soil mapping units ("Faraon clay", "Hydrosol"...), each with its soil
 * series and agro-ecological zone (Highlands, Uplands, Lowlands).
 *
 * How they differ from the shapefile:
 * - Its coordinates are on the Luzon 1911 datum; they were moved to WGS 84
 *   like the rest of the map (about 150 m east and 110–165 m south). Its
 *   lines only match the boundary files to within a few hundred metres
 *   anyway, in no one direction.
 * - Names keep the shapefile's wording, with its slips fixed:
 *   "undiferrentiated", "gravelty", "Alimoidan", missing brackets, and
 *   "Alimodian - Barotac complex" written "Alimodian–Barotac complex".
 * - `group` is ours: each unit sorted by the texture in its name (see
 *   SoilGroup).
 * - soil-map.geojson is simplified to about 200 m, drops slivers under
 *   0.02 km², and leaves out "Water body (includes no data)", which also
 *   covers land the map has no soils for, such as Batanes.
 * - {region,province,city}/<location id>.json say how much of the place's
 *   outline each soil covers, measured on a grid of about 160 m on the full
 *   detail map. Places whose boundary file is a placeholder have no file.
 */

/** URL of a place's file in public/soil-types. */
export function soilTypesUrl(location: Pick<LocationOption, "id" | "level">) {
  return `/soil-types/${location.level}/${location.id}.json`;
}

/** A place's soils, or null when it has no outline to measure them in. */
export async function fetchPlaceSoils(
  location: Pick<LocationOption, "id" | "level">,
  signal?: AbortSignal,
): Promise<PlaceSoils | null> {
  const url = soilTypesUrl(location);
  const response = await fetch(url, { signal });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`GET ${url} failed with status ${response.status}`);
  }
  return (await response.json()) as PlaceSoils;
}
