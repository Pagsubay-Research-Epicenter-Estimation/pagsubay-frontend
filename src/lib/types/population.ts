/*
 * The files in public/population: for each region, province and city or
 * municipality on the historical-catalog map, the Philippine Statistics
 * Authority's record of it in the Philippine Standard Geographic Code (PSGC).
 * src/lib/services/population-service.ts says how they were made.
 */

/** One census count. */
export type PopulationCount = {
  /** Census year: 2015, 2020 or 2024. */
  year: number;
  /** null where the PSA has no figure, e.g. for a place created later. */
  count: number | null;
  /**
   * The PSA's remark on the figure, as it writes it, e.g. "excluding CITY OF
   * ISABELA". The panel shows the place's note instead, which covers it.
   */
  remark?: string;
};

/** A place as the PSGC lists it. Fields the PSA leaves blank are left out. */
export type PsgcPlace = {
  /** 10-digit PSGC code, e.g. "1130700000" for Davao City. */
  code: string;
  /** The PSA's name, e.g. "City of Davao". */
  name: string;
  /**
   * The PSA's geographic level: "Reg", "Prov", "City", "Mun", "SubMun" (a
   * district of Manila) or "Bgy". It is "" for two areas that are none of
   * these: BARMM's Special Geographic Area and the PSA's "City of Isabela
   * (Not a Province)".
   */
  level: string;
  /** Cities only: "HUC" (highly urbanized), "ICC" (independent component) or "CC" (component). */
  cityClass?: "HUC" | "ICC" | "CC";
  /** "1st" to "5th". A few end in "*", as the PSA lists them. */
  incomeClass?: string;
  /** Barangays only. */
  urbanRural?: "Urban" | "Rural";
  /** "Capital" (of its province), or "Pob." for a barangay that is a town's poblacion. */
  status?: string;
  /** A former name, e.g. "Saug" for Asuncion. */
  oldName?: string;
  /** Manila's barangays only: the district each is in, e.g. "Tondo I/II". */
  district?: string;
  /** One count per census, oldest first. */
  population: PopulationCount[];
};

/** One file in public/population: the PSA's record of one place on the map. */
export type PlaceInfo = PsgcPlace & {
  /** The PSGC edition the data is from, e.g. "Q3_2026". */
  edition: string;
  islandGroup?: "Luzon" | "Visayas" | "Mindanao";
  /** The PSA's province and region of the place, nearest first. */
  parents: { code: string; name: string }[];
  /**
   * Ours, not the PSA's: why its figures may not fit the outline on the map,
   * e.g. a region that has changed since the boundary data was made.
   */
  note?: string;
  /**
   * What the PSA lists in it: a region's provinces and independent cities, a
   * province's cities and municipalities, or a city's barangays.
   */
  places: PsgcPlace[];
};
