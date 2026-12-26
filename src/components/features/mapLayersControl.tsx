"use client";

import { useState } from "react";
import { LayerLegend } from "@/components/features/mapLegend";
import { Disclosure, DisclosureChevron } from "@/components/shared/disclosure";
import { MAP_LAYER_GROUPS, type MapLayerId } from "@/lib/maps/map-layers";
import { DENSITY_CLASSES } from "@/lib/maps/population-density";
import { SOIL_MAP_CLASSES } from "@/lib/maps/soil-types";
import { cn } from "@/lib/utils";

const [CLAYEY, LOAMY, MOUNTAIN, OTHER_SOIL] = SOIL_MAP_CLASSES.map((c) => c.color);
const DENSITY = DENSITY_CLASSES.map((c) => c.color);

const LAYERS = MAP_LAYER_GROUPS.flatMap((group) => group.layers);
/** The radio buttons, in order: the bare map first. */
const CHOICES: { id: MapLayerId | null; label: string }[] = [{ id: null, label: "None" }, ...LAYERS];

/** A small picture of each choice, in its own colours; None is the bare base map. */
function LayerThumbnail({ id }: { id: MapLayerId | null }) {
  return (
    <svg viewBox="0 0 72 72" className="size-full" aria-hidden="true">
      <rect width="72" height="72" fill="#f8f4f0" />
      {id === null || id === "active-faults" ? (
        <path d="M48 0h24v30c-9 2-15-3-17-10S50 3 48 0Z" fill="#aad3df" />
      ) : null}
      {id === null ? (
        <path d="M-2 50C16 44 30 52 44 42s20-8 30-10" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
      ) : id === "active-faults" ? (
        [
          "M-2 54C14 46 22 52 34 40S52 22 74 18",
          "M8 74C16 62 30 64 38 54s18-12 36-8",
        ].map((d) => (
          <g key={d} fill="none" strokeLinecap="round">
            <path d={d} stroke="#ffffff" strokeWidth="5.5" />
            <path d={d} stroke="#dc2626" strokeWidth="3" />
          </g>
        ))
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

/**
 * The map's display options, in the sidebar under Historical Catalog: a
 * dropdown of radio buttons, so the map shows one layer at a time or none,
 * with the chosen layer's description and legend beneath them.
 */
export function DisplayOptions({
  selected,
  onSelect,
}: {
  selected: MapLayerId | null;
  onSelect: (layer: MapLayerId | null) => void;
}) {
  const [isOpen, setIsOpen] = useState(true);
  const chosen = LAYERS.find((layer) => layer.id === selected) ?? null;

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="display-options"
        className="flex h-10 w-full items-center gap-2 pl-10.5 pr-3 text-left text-[13px] font-semibold text-pagsubay-slate-800 transition-colors duration-150 hover:bg-pagsubay-slate-50 active:bg-pagsubay-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pagsubay-sky-600 motion-reduce:transition-none"
      >
        <span className="flex-1">Display options</span>
        <DisclosureChevron isOpen={isOpen} className="text-pagsubay-slate-500" />
      </button>

      <Disclosure id="display-options" isOpen={isOpen}>
        <fieldset className="min-w-0">
          <legend className="sr-only">Map layer</legend>
          {CHOICES.map((choice) => {
            const isChosen = choice.id === selected;
            return (
              <label
                key={choice.id ?? "none"}
                className="flex min-h-10 cursor-pointer items-center gap-3 py-1.5 pl-13.5 pr-3 transition-colors duration-150 hover:bg-pagsubay-slate-50 active:bg-pagsubay-slate-100 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-pagsubay-sky-600 motion-reduce:transition-none"
              >
                <input
                  type="radio"
                  name="map-layer"
                  checked={isChosen}
                  onChange={() => onSelect(choice.id)}
                  className="size-4 shrink-0 cursor-pointer accent-pagsubay-sky-700 focus-visible:outline-none"
                />
                <span
                  className={cn(
                    "block size-7 shrink-0 overflow-hidden rounded ring-1 ring-pagsubay-slate-300",
                    isChosen && "ring-2 ring-pagsubay-sky-600",
                  )}
                >
                  <LayerThumbnail id={choice.id} />
                </span>
                <span
                  className={cn(
                    "min-w-0 text-[13px] text-pagsubay-slate-800",
                    isChosen ? "font-semibold" : "font-medium",
                  )}
                >
                  {choice.label}
                </span>
              </label>
            );
          })}
        </fieldset>

        {chosen ? (
          <div className="flex flex-col gap-2.5 pb-3 pl-13.5 pr-3 pt-1.5">
            <p className="text-xs leading-snug text-pagsubay-slate-600">{chosen.description}</p>
            <LayerLegend id={chosen.id} />
          </div>
        ) : null}
      </Disclosure>
    </div>
  );
}
