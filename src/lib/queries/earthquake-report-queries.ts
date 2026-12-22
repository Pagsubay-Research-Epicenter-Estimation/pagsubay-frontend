"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  fetchEarthquakeReport,
  fetchEarthquakeReports,
} from "@/lib/services/earthquake-report-service";
import type { EarthquakeReportFilters } from "@/lib/types/earthquake-report";

/** Cache keys: React Query stores each answer under its key. */
export const earthquakeReportKeys = {
  all: ["earthquake-reports"] as const,
  list: (filters: EarthquakeReportFilters) =>
    [...earthquakeReportKeys.all, "list", filters] as const,
  detail: (id: string) => [...earthquakeReportKeys.all, "detail", id] as const,
};

/** The epicenters for one month, inside the chosen area. */
export function useEarthquakeReports(
  filters: EarthquakeReportFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: earthquakeReportKeys.list(filters),
    queryFn: ({ signal }) => fetchEarthquakeReports(filters, signal),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });
}

/** One earthquake with its felt reports, once a pin is selected. */
export function useEarthquakeReport(id: string | null) {
  return useQuery({
    queryKey: earthquakeReportKeys.detail(id ?? ""),
    queryFn: ({ signal }) => fetchEarthquakeReport(id as string, signal),
    enabled: id !== null,
    staleTime: 5 * 60_000,
  });
}