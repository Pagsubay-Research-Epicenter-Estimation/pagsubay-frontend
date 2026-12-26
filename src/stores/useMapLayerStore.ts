import { create } from "zustand";
import type { MapLayerId } from "@/lib/maps/map-layers";

/**
 * The layer the Historical Catalog map shows, picked in the sidebar's
 * Display options: one at a time, or none. Kept while moving between pages.
 */
type MapLayerState = {
  layer: MapLayerId | null;
  setLayer: (layer: MapLayerId | null) => void;
};

export const useMapLayerStore = create<MapLayerState>((set) => ({
  layer: "active-faults",
  setLayer: (layer) => set({ layer }),
}));
