import type { LocationOption } from "@/lib/types/historical-catalog";
import type { PlaceInfo } from "@/lib/types/population";

/*
 * public/population has one file per region, province and city or
 * municipality on the historical-catalog map, named by its location id. Each
 * holds what the PSA's PSGC API (classification.psa.gov.ph, edition Q3_2026)
 * gives for that place: its census populations and details, and the places
 * in it, down to barangays. They were downloaded once with the PSA key in
 * the backend's .env, so the browser never needs the key.
 *
 * How the files differ from the API's answers:
 * - The boundary data has no PSGC codes, so places were matched by name.
 *   Renamed and respelled towns were matched by hand, e.g. Jetafe is the
 *   PSA's Getafe, and San Isidro (Davao del Norte) its Sawata.
 * - The lakes the boundary data lists as towns ("Taal lake") have no file,
 *   nor does the stray Hinunangan under Quezon.
 * - Populations are numbers instead of text (" 5,026,128 "), null where the
 *   PSA has "-". A remark the PSA puts before a figure is kept as `remark`.
 * - `note` is ours: it says where the map's outline and the PSA's current
 *   place differ, e.g. ARMM and BARMM, or the provinces that moved to the
 *   Negros Island Region in 2024.
 * - Field names are camelCase, and fields the PSA leaves blank are left out.
 */

/** URL of a place's file in public/population. */
export function populationUrl(location: Pick<LocationOption, "id" | "level">) {
  return `/population/${location.level}/${location.id}.json`;
}

/** A place's PSA data, or null when it has none, as for a lake. */
export async function fetchPlaceInfo(
  location: Pick<LocationOption, "id" | "level">,
  signal?: AbortSignal,
): Promise<PlaceInfo | null> {
  const url = populationUrl(location);
  const response = await fetch(url, { signal });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`GET ${url} failed with status ${response.status}`);
  }
  return (await response.json()) as PlaceInfo;
}
