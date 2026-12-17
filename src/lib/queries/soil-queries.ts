"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPlaceSoils } from "@/lib/services/soil-service";
import type { LocationOption } from "@/lib/types/historical-catalog";

/** A place's soils. The files never change while the app runs, so each is fetched once. */
export const usePlaceSoils = (location: LocationOption | null) => {
  return useQuery({
    queryKey: ["place-soils", location?.id],
    queryFn: ({ signal }) => fetchPlaceSoils(location!, signal),
    enabled: !!location,
    staleTime: Infinity,
  });
};
