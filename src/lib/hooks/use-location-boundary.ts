import { useEffect, useState } from "react";
import { loadBoundary, type Boundary } from "@/lib/maps/location-boundary";
import type { LocationOption } from "@/lib/types/historical-catalog";

export type BoundaryStatus = "idle" | "loading" | "ready" | "error";

type LoadedBoundary = {
  locationId: string;
  /** null when the boundary could not be loaded. */
  boundary: Boundary | null;
};

/** Loads the boundary of the selected location, ignoring results for locations no longer selected. */
export function useLocationBoundary(location: LocationOption | null) {
  const [loaded, setLoaded] = useState<LoadedBoundary | null>(null);

  useEffect(() => {
    if (!location) return;
    let isCurrent = true;

    loadBoundary(location)
      .then((boundary) => {
        if (isCurrent) setLoaded({ locationId: location.id, boundary });
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        console.error(error);
        setLoaded({ locationId: location.id, boundary: null });
      });

    return () => {
      isCurrent = false;
    };
  }, [location]);

  const current = location && loaded?.locationId === location.id ? loaded : null;

  let status: BoundaryStatus = "idle";
  if (location && !current) status = "loading";
  else if (current) status = current.boundary ? "ready" : "error";

  return { boundary: current?.boundary ?? null, status };
}
