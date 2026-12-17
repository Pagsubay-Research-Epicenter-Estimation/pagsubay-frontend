export type RadiusUnit =
  | "km"
  | "mi"
  | "m"
  | "ft"
  | "yd"
  | "nmi"
  | "cm"
  | "mm"
  | "in"
  | "league";

export type RegionOption = {
  /** Region part of the boundary file name, e.g. "davao-region-region-xi". */
  id: string;
  /** Name as written in the GeoJSON `region_name`, e.g. "Davao Region". */
  name: string;
  /** Short designation shown beside the name, e.g. "Region XI" or "NCR". */
  designation: string;
  /** Other words people search for: numeric designations, acronyms, common names. */
  keywords: string[];
};

export type LocationLevel = "region" | "province" | "city";

/** A region, province or city/municipality the map search can find and highlight. */
export type LocationOption = {
  /** Slug path of its boundary file, e.g. "davao-region-region-xi.davao-del-sur.davao-city". */
  id: string;
  level: LocationLevel;
  name: string;
  /** Regions only, e.g. "Region XI" or "NCR". */
  designation?: string;
  /** Other words people search for: region numbers and acronyms, current names of renamed places. */
  keywords: string[];
  /** The province and region this place is in, nearest first. */
  parents: LocationOption[];
  /**
   * False when its boundary file holds only a placeholder, so the map cannot
   * highlight it. The search still lists it, as unavailable.
   */
  hasBoundary: boolean;
};

export type EpicenterReportStatus = "Pending" | "Approved";

export type EpicenterReport = {
  id: string;
  location: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  depthKm: number;
  magnitude: number;
  notes: string;
  submittedBy: string;
  status: EpicenterReportStatus;
};
