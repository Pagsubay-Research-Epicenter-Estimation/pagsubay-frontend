"use client";

import { useState } from "react";
import { Layers, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  MAP_LAYER_GROUPS,
  type MapLayerId,
} from "@/lib/maps/map-layers";
import { DENSITY_CLASSES } from "@/lib/maps/population-density";
import { SOIL_MAP_CLASSES } from "@/lib/maps/soil-types";
import { cn } from "@/lib/utils";

const [CLAYEY, LOAMY, MOUNTAIN, OTHER_SOIL] = SOIL_MAP_CLASSES.map((c) => c.color);
const DENSITY = DENSITY_CLASSES.map((c) => c.color);

/** A small picture of each layer, in its own colours, as Google Maps has. */
function LayerThumbnail({ id }: { id: MapLayerId }) {
  return (
    <svg viewBox="0 0 72 72" className="size-full" aria-hidden="true">
      <rect width="72" height="72" fill="#f8f4f0" />
      {id === "active-faults" ? (
        <>
          <path d="M48 0h24v30c-9 2-15-3-17-10S50 3 48 0Z" fill="#aad3df" />
          {[
            "M-2 54C14 46 22 52 34 40S52 22 74 18",
            "M8 74C16 62 30 64 38 54s18-12 36-8",
          ].map((d) => (
            <g key={d} fill="none" strokeLinecap="round">
              <path d={d} stroke="#ffffff" strokeWidth="5.5" />
              <path d={d} stroke="#dc2626" strokeWidth="3" />
            </g>
          ))}
        </>
      ) : id === "population" ? (
        [
          [0, 1, 2, 1],
          [1, 3, 4, 2],
          [2, 5, 6, 3],
          [1, 3, 4, 1],
        ].flatMap((row, y) =>
          row.map((step, x) => (
            <rect
              key={`${x}-${y}`}
              x={x * 18 + 1}
              y={y * 18 + 1}
              width="16"
              height="16"
              rx="1.5"
              fill={DENSITY[step]}
            />
          )),
        )
      ) : (
        <g stroke="#ffffff" strokeWidth="1.5">
          <path d="M0 0h40c-4 10 2 18-6 26S8 30 0 36Z" fill={MOUNTAIN} />
          <path d="M40 0h32v28c-10 4-22-2-28 6S30 24 34 26s-2-16 6-26Z" fill={CLAYEY} />
          <path d="M0 36c8-6 26-4 34-10s4 4 10 8 18-10 28-6v44H38c2-10-8-16-14-14S6 62 0 60Z" fill={LOAMY} />
          <path d="M0 60c6 2 18-6 24-4s16 6 14 16H0Z" fill={OTHER_SOIL} />
        </g>
      )}
    </svg>
  );
}

type MapLayersControlProps = {
  visibleLayers: readonly MapLayerId[];
  onToggleLayer: (id: MapLayerId) => void;
  className?: string;
};

/**
 * The Layers button and its popup, as in Google Maps: one tile per layer,
 * outlined in blue while it is shown. The popup stays open while layers are
 * switched, so the map can be watched changing behind it.
 */
export function MapLayersControl({
  visibleLayers,
  onToggleLayer,
  className,
}: MapLayersControlProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex size-10 items-center justify-center rounded-md bg-pagsubay-sky-600 text-white shadow-md transition hover:bg-pagsubay-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 data-[state=open]:bg-pagsubay-sky-700",
            className,
          )}
          aria-label="Map layers"
        >
          <Layers className="size-5" />
        </button>
      </PopoverTrigger>

      <PopoverContent
        side="top"
        align="start"
        sideOffset={8}
        aria-labelledby="map-layers-title"
        className="w-76 rounded-lg border-pagsubay-slate-200 bg-white p-0 text-pagsubay-slate-900 shadow-lg"
      >
        <div className="flex items-center justify-between px-4 pt-3">
          <h2 id="map-layers-title" className="text-sm font-bold">
            Map layers
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex size-7 items-center justify-center rounded-md text-pagsubay-slate-600 hover:bg-pagsubay-slate-100"
            aria-label="Close map layers"
          >
            <X className="size-4" />
          </button>
        </div>

        {MAP_LAYER_GROUPS.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`${group.id}-title`}
            className="px-4 pb-3 pt-1"
          >
            <h3 id={`${group.id}-title`} className="text-xs font-bold text-pagsubay-slate-800">
              {group.title}
              <span className="font-normal text-pagsubay-slate-600">
                {" "}
                · {group.subtitle}
              </span>
            </h3>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {group.layers.map((layer) => {
                const isShown = visibleLayers.includes(layer.id);
                return (
                  <button
                    key={layer.id}
                    type="button"
                    aria-pressed={isShown}
                    title={layer.description}
                    onClick={() => onToggleLayer(layer.id)}
                    className="flex flex-col items-center gap-1.5 rounded-md p-1 hover:bg-pagsubay-slate-100 focus-visible:outline-2 focus-visible:outline-pagsubay-sky-600"
                  >
                    <span
                      className={cn(
                        "block size-18 overflow-hidden rounded-md ring-1 ring-pagsubay-slate-300",
                        isShown && "ring-2 ring-pagsubay-sky-600",
                      )}
                    >
                      <LayerThumbnail id={layer.id} />
                    </span>
                    <span
                      className={cn(
                        "text-xs text-pagsubay-slate-700",
                        isShown && "font-semibold text-pagsubay-sky-700",
                      )}
                    >
                      {layer.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}

        <p className="border-t border-pagsubay-slate-200 px-4 py-2.5 text-[11px] leading-snug text-pagsubay-slate-600">
          Population and soil types colour the same areas, so one shows at a
          time.
        </p>
      </PopoverContent>
    </Popover>
  );
}
