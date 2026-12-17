import type {
  LocationLevel,
  LocationOption,
} from "@/lib/types/historical-catalog";

export const MAX_LOCATION_RESULTS = 50;

const OWN_WORD_SCORE = 3;
const OWN_WORD_START_SCORE = 2;
const PARENT_WORD_SCORE = 1;
const PARENT_WORD_START_SCORE = 0.5;
const EXACT_NAME_BONUS = 2;
const LEVEL_ORDER: Record<LocationLevel, number> = {
  region: 0,
  province: 1,
  city: 2,
};

/** What the search box shows once a place is picked, e.g. "San Jose, Batangas". */
export function formatLocationLabel(location: LocationOption) {
  if (location.level === "region" && location.designation) {
    return `${location.name} (${location.designation})`;
  }
  if (location.level === "city" && location.parents[0]) {
    return `${location.name}, ${location.parents[0].name}`;
  }
  return location.name;
}

/**
 * The line under a result: a region's designation, otherwise where the place
 * is. Starts with a note when the map has no boundary to highlight.
 */
export function describeLocation(location: LocationOption) {
  const parentNames = location.parents.map((parent) => parent.name).join(", ");
  const description =
    location.level === "region"
      ? (location.designation ?? "Region")
      : location.level === "province"
        ? `Province · ${parentNames}`
        : parentNames;
  return location.hasBoundary ? description : `No boundary data · ${description}`;
}

/** Lowercase words with accents and punctuation removed: "Las Piñas" -> ["las", "pinas"]. */
function toWords(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function ownTexts(location: LocationOption) {
  return [location.name, location.designation ?? "", ...location.keywords];
}

type SearchEntry = {
  location: LocationOption;
  ownWords: string[];
  parentWords: string[];
  /** Name, designation and keywords as whole phrases, to spot an exact match. */
  ownPhrases: string[];
};

function toSearchEntry(location: LocationOption): SearchEntry {
  const texts = ownTexts(location);
  return {
    location,
    ownWords: texts.flatMap(toWords),
    parentWords: location.parents.flatMap((parent) =>
      ownTexts(parent).flatMap(toWords),
    ),
    ownPhrases: texts.map((text) => toWords(text).join(" ")),
  };
}

function scoreEntry(entry: SearchEntry, queryWords: string[], queryPhrase: string) {
  let score = 0;
  let matchesOwnName = false;

  for (const word of queryWords) {
    if (entry.ownWords.includes(word)) {
      score += OWN_WORD_SCORE;
      matchesOwnName = true;
    } else if (entry.ownWords.some((own) => own.startsWith(word))) {
      score += OWN_WORD_START_SCORE;
      matchesOwnName = true;
    } else if (entry.parentWords.includes(word)) {
      score += PARENT_WORD_SCORE;
    } else if (entry.parentWords.some((parent) => parent.startsWith(word))) {
      score += PARENT_WORD_START_SCORE;
    } else {
      return 0;
    }
  }

  // Parent names only narrow a search: "batangas" alone should find the
  // province and Batangas City, not every town in Batangas.
  if (!matchesOwnName) return 0;
  return entry.ownPhrases.includes(queryPhrase) ? score + EXACT_NAME_BONUS : score;
}

/**
 * Returns a search over `locations`. A blank query lists the regions.
 * Otherwise every word of the query must match the place's own name (or
 * keywords), or the name of the province or region it is in, so
 * "san jose batangas" finds San Jose in Batangas. Places the map can
 * highlight come before places without a boundary. Then whole words beat word
 * starts, own names beat parent names, and an exact name ranks first; ties go
 * to regions, then provinces, then cities, then list order.
 */
export function createLocationSearch(locations: LocationOption[]) {
  const entries = locations.map(toSearchEntry);
  const regions = locations.filter((location) => location.level === "region");

  return function searchLocations(query: string) {
    const queryWords = toWords(query);
    if (queryWords.length === 0) return regions;
    const queryPhrase = queryWords.join(" ");

    return entries
      .map((entry, index) => ({
        entry,
        index,
        score: scoreEntry(entry, queryWords, queryPhrase),
      }))
      .filter((match) => match.score > 0)
      .sort(
        (a, b) =>
          Number(b.entry.location.hasBoundary) -
            Number(a.entry.location.hasBoundary) ||
          b.score - a.score ||
          LEVEL_ORDER[a.entry.location.level] -
            LEVEL_ORDER[b.entry.location.level] ||
          a.index - b.index,
      )
      .slice(0, MAX_LOCATION_RESULTS)
      .map((match) => match.entry.location);
  };
}
