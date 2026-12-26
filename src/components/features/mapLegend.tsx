"use client";

import type { MapLayerId } from "@/lib/maps/map-layers";
import { DENSITY_CLASSES, NO_OUTLINE_COLOR } from "@/lib/maps/population-density";
import { SOIL_MAP_CLASSES } from "@/lib/maps/soil-types";

const shortCount = new Intl.NumberFormat("en-PH", { notation: "compact" });
const countFormat = new Intl.NumberFormat("en-PH");

function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="size-3 shrink-0 rounded-[2px] ring-1 ring-black/10"
      style={{ backgroundColor: color }}
    />
  );
}

/** The density classes as one stepped bar, with each class's lower bound under its edge. */
function PopulationLegend() {
  const breaks = DENSITY_CLASSES.slice(1).map((densityClass) => densityClass.from);
  return (
    <div>
      <div className="flex gap-0.5" aria-hidden="true">
        {DENSITY_CLASSES.map(({ from, color }) => (
          <span key={from} className="h-2.5 flex-1 first:rounded-l-[2px] last:rounded-r-[2px]" style={{ backgroundColor: color }} />
        ))}
      </div>
      <div className="relative mt-0.5 h-4 text-[11px] tabular-nums text-pagsubay-slate-600" aria-hidden="true">
        {breaks.map((from, i) => (
          <span
            key={from}
            className="absolute -translate-x-1/2"
            style={{ left: `${((i + 1) / DENSITY_CLASSES.length) * 100}%` }}
          >
            {shortCount.format(from)}
          </span>
        ))}
      </div>
      {/* The same classes for screen readers, which can't see the bar. */}
      <ul className="sr-only">
        {DENSITY_CLASSES.map(({ from }, i) => {
          const next = DENSITY_CLASSES[i + 1]?.from;
          return (
            <li key={from}>
              {next
                ? `${countFormat.format(from)} to ${countFormat.format(next)} people per km²`
                : `${countFormat.format(from)} people per km² or more`}
              , shade {i + 1} of {DENSITY_CLASSES.length}
            </li>
          );
        })}
      </ul>
      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-pagsubay-slate-700">
        <Swatch color={NO_OUTLINE_COLOR} />
        Towns without map outlines
      </p>
    </div>
  );
}

function SoilLegend() {
  return (
    <div>
      <ul className="flex flex-col gap-1">
        {SOIL_MAP_CLASSES.map((mapClass) => (
          <li
            key={mapClass.id}
            title={mapClass.detail}
            className="flex items-center gap-1.5 text-[11px] text-pagsubay-slate-700"
          >
            <Swatch color={mapClass.color} />
            {mapClass.label}
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[11px] text-pagsubay-slate-600">
        Uncoloured: water, or no soil data
      </p>
    </div>
  );
}

function FaultLegend() {
  return (
    <p className="flex items-center gap-1.5 text-[11px] text-pagsubay-slate-700">
      <svg viewBox="0 0 20 8" className="h-2 w-5 shrink-0" aria-hidden="true">
        <path d="M1 6C6 2 12 7 19 2" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      Active fault
    </p>
  );
}

/**
 * What one layer's colours mean, drawn under the layer's name in its row of
 * the sidebar, which titles it.
 */
export function LayerLegend({ id }: { id: MapLayerId }) {
  if (id === "population") return <PopulationLegend />;
  if (id === "soil-types") return <SoilLegend />;
  return <FaultLegend />;
}
