/**
 * The texture group a soil mapping unit was sorted into, from its name:
 * "Faraon clay" is clay, "Annam sandy clay loam" a clay loam, "Hydrosol" a
 * wet soil. "other" is soil complexes, undifferentiated soils and filled land.
 */
export type SoilGroup =
  | "clay"
  | "clay-loam"
  | "loam"
  | "sandy-loam"
  | "sand"
  | "wet"
  | "mountain"
  | "other";

/** The soil map's agro-ecological zone for each mapping unit. */
export type SoilZone = "Highlands" | "Uplands" | "Lowlands";

/** One soil mapping unit and how much of the place it covers. */
export type SoilShare = {
  /** The soil map's name for it, e.g. "Faraon clay (steep phase)". */
  description: string;
  series: string;
  zone?: SoilZone;
  group: SoilGroup;
  /** Percent of the area inside the place's outline, to one decimal. */
  percent: number;
};

/** A place's file in public/soil-types. */
export type PlaceSoils = {
  /** The largest soils, at most 12, each covering at least 0.5% of the place. */
  soils: SoilShare[];
  /** The soils too small to list, together. */
  otherSoils?: { count: number; percent: number };
  groups: { group: SoilGroup; percent: number }[];
  zones: { zone: SoilZone; percent: number }[];
  /** Covered by the soil map's "Water body (includes no data)". */
  waterPercent: number;
  /** Inside the outline but outside the soil map, mostly along coasts. */
  unmappedPercent: number;
};
