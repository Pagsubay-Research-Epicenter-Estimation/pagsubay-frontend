import { API_BASE_URL } from "@/lib/config/api";
import { getCurrentCatalogMonth } from "@/lib/config/historical-catalog";
import { apiFetch } from "@/lib/request";
import type {
  EarthquakeReportDetail,
  EarthquakeReportFilters,
  EarthquakeReportListResponse,
  EpicenterEstimate,
} from "@/lib/types/earthquake-report";

type ApiError = {
  message?: string | string[];
};

async function toError(response: Response, fallback: string): Promise<Error> {
  try {
    const body = (await response.json()) as ApiError;
    if (Array.isArray(body.message)) return new Error(body.message.join(" "));
    if (body.message) return new Error(body.message);
  } catch {

  }
  return new Error(fallback);
}

/** GET /earthquake-reports: one month of quakes filtered */
export async function fetchEarthquakeReports(
  filters: EarthquakeReportFilters = {},
  signal?: AbortSignal,
): Promise<EarthquakeReportListResponse> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  if (!params.has("month") && !params.has("startDate") && !params.has("endDate")) {
    params.set("month", getCurrentCatalogMonth());
  }
  const query = params.toString();

  const response = await apiFetch(
    `${API_BASE_URL}/earthquake-reports${query ? `?${query}` : ""}`,
    { signal },
  );
  if (!response.ok) {
    throw await toError(response, "Unable to load earthquakes. Please try again.");
  }
  return (await response.json()) as EarthquakeReportListResponse;
}

/** GET /earthquake-reports/:id: one quake with its felt reports. */
export async function fetchEarthquakeReport(
  id: string,
  signal?: AbortSignal,
): Promise<EarthquakeReportDetail> {
  const response = await apiFetch(
    `${API_BASE_URL}/earthquake-reports/${encodeURIComponent(id)}`,
    { signal },
  );
  if (!response.ok) {
    throw await toError(response, "Unable to load this earthquake. Please try again.");
  }
  const result = (await response.json()) as { data: EarthquakeReportDetail };
  return result.data;
}

/** Calculate an estimate for one reported intensity of one database event. */
export async function estimateEpicenter(
  id: string,
  intensity: number,
  signal?: AbortSignal,
): Promise<EpicenterEstimate> {
  const response = await apiFetch(
    `${API_BASE_URL}/earthquake-reports/${encodeURIComponent(id)}/epicenter-estimates`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intensity }),
      signal,
    },
  );
  if (response.status === 401) {
    throw new Error("Your session has expired. Please sign in again.");
  }
  if (!response.ok) {
    throw await toError(response, "Unable to estimate the epicenter. Please try again.");
  }
  const result = (await response.json()) as { data: EpicenterEstimate };
  return result.data;
}
