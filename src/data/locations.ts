import locationIndex from "../../public/geo-locations/location-index.json";
import { HISTORICAL_CATALOG_REGIONS } from "@/data/regions";
import type {
  LocationLevel,
  LocationOption,
} from "@/lib/types/historical-catalog";

/*
 * location-index.json lists every province and city/municipality that has a
 * boundary file in public/geo-locations, each city as [slug, name, ...other
 * names]. It sits with those files but is imported, not downloaded: it is
 * small (78 KB) and the search needs it the moment the page opens.
 *
 * Its names differ from the files on purpose: the "ñ" the data lost is put
 * back (the files say "Las Pias"), and places the data calls by a former name
 * also get their current one ("Davao de Oro", "Caloocan City").
 * `withoutBoundary` lists the places whose file holds a placeholder instead
 * of an outline. Update the list by hand when those files change;
 * src/__tests__/location-search.test.ts names anything that no longer matches.
 */

// Typed explicitly: once the data is fixed the list is empty, and TypeScript
// would read an empty JSON array as never[].
const WITHOUT_BOUNDARY = new Set<string>(locationIndex.withoutBoundary);

/**
 * Every place the map search can find, in official region order: each
 * region, then its provinces, each followed by its cities and municipalities.
 */
export const HISTORICAL_CATALOG_LOCATIONS: LocationOption[] =
  HISTORICAL_CATALOG_REGIONS.flatMap((regionOption) => {
    const region: LocationOption = {
      id: regionOption.id,
      level: "region",
      name: regionOption.name,
      designation: regionOption.designation,
      keywords: regionOption.keywords,
      parents: [],
      hasBoundary: !WITHOUT_BOUNDARY.has(regionOption.id),
    };

    const places = locationIndex.provinces
      .filter((entry) => entry.id.startsWith(`${region.id}.`))
      .flatMap((entry) => {
        const province: LocationOption = {
          id: entry.id,
          level: "province",
          name: entry.name,
          keywords: entry.aliases ?? [],
          parents: [region],
          hasBoundary: !WITHOUT_BOUNDARY.has(entry.id),
        };
        const cities = entry.cities.map(
          ([slug, name, ...aliases]): LocationOption => {
            const id = `${entry.id}.${slug}`;
            return {
              id,
              level: "city",
              name,
              keywords: aliases,
              parents: [province, region],
              hasBoundary: !WITHOUT_BOUNDARY.has(id),
            };
          },
        );
        return [province, ...cities];
      });

    return [region, ...places];
  });

export const HISTORICAL_CATALOG_REGION_LOCATIONS =
  HISTORICAL_CATALOG_LOCATIONS.filter((location) => location.level === "region");

const BOUNDARY_FILES: Record<LocationLevel, { folder: string; suffix: string }> = {
  region: { folder: "geojson_region", suffix: ".any.any.any.geo.json" },
  province: { folder: "geojson_province", suffix: ".any.any.geo.json" },
  city: { folder: "geojson_city", suffix: ".any.geo.json" },
};

/** URL of the location's boundary file in public/geo-locations. */
export function boundaryUrl(location: Pick<LocationOption, "id" | "level">) {
  const { folder, suffix } = BOUNDARY_FILES[location.level];
  return `/geo-locations/${folder}/ph.${location.id}${suffix}`;
}
