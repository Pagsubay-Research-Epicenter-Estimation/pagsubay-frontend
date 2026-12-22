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