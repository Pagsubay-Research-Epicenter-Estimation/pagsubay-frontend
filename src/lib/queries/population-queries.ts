"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPlaceInfo } from "@/lib/services/population-service";
import type { LocationOption } from "@/lib/types/historical-catalog";

/** A place's PSA data. The files never change while the app runs, so each is fetched once. */
export const usePlaceInfo = (location: LocationOption | null) => {
  return useQuery({
    queryKey: ["place-info", location?.id],
    queryFn: ({ signal }) => fetchPlaceInfo(location!, signal),
    enabled: !!location,
    staleTime: Infinity,
  });
};
