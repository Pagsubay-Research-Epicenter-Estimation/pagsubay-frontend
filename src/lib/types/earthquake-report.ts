/* Query values GET /earthquake-reports accepts */
export type EarthquakeReportFilters = {
    month?: string;
    startDate?: string;
    endDate?: string;
    minMagnitude?: number;
    latitude?: number;
    longitude?: number;
    radiusKm?: number;
};

/* One quake in the list */
export type EarthquakeReportSummary = {
    id: string;
    eventId: string | null;
    occurredAt: string | null;
    date: string;
    time: string;
    latitude: number;
    longitude: number;
    magnitude: number;
    location: string;
    /* Intensities of V and up that were reported */
    candidateIntensityLevels: number[];
};

/** The pagination part of the list response */
export type EarthquakeReportPagination = {
  month: string | null;
  previousMonth: string | null;
  nextMonth: string | null;
  total: number;
};

/* Full response of GET /earthquake-reports. */
export type EarthquakeReportListResponse = {
  data: EarthquakeReportSummary[];
  pagination: EarthquakeReportPagination;
};

/* One felt report: a place and the intensity people felt there */
export type IntensityObservation = {
  id: string;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  reportedIntensity: string | null; // e.g. "IV" or "4"
};

/* One quake with its felt reports  */
export type EarthquakeReportDetail = {
  id: string;
  eventId: string | null;
  occurredAt: string | null;
  date: string;
  time: string;
  latitude: number;
  longitude: number;
  depth: number | null;
  magnitude: number;
  location: string;
  city: string | null;
  province: string | null;
  region: string | null;
  intensityObservations: IntensityObservation[];
};

export type EpicenterCoordinates = {
  h: number; // Latitude
  k: number; // Longitude
};

export type EpicenterRadiusStats = {
  min_deg: number;
  min_km: number;
  max_deg: number;
  max_km: number;
  mean_deg: number;
  std_deg: number;
  mean_km: number;
  std_km: number;
  radii: { station_id: string; radius_deg: number; radius_km: number }[];
};

export type EpicenterCalculation = {
  id: string;
  timestamp: string;
  status: string;
  n_stations: number;
  measured_epicenter: { x: number; y: number };
  initial_epicenter: EpicenterCoordinates;
  initial_epicenter_std: EpicenterCoordinates;
  initial_radii_stats: EpicenterRadiusStats;
  measured_radii_deg: number[];
  measured_radii_std_deg: number;
  distance_to_measured_epicenter_km: number;
  absolute_d_deg: number;
  outlier_stations: string[];
  recalculated_epicenter?: EpicenterCoordinates | null;
  recalculated_epicenter_std?: EpicenterCoordinates | null;
  recalculated_radii_stats?: EpicenterRadiusStats | null;
  recalculated_distance_to_measured_epicenter_km?: number | null;
};

export type EpicenterEstimate = {
  earthquakeEntryId: string;
  intensity: number;
  calculation: EpicenterCalculation;
  pdf: { filename: string; mimeType: string; base64: string };
};
