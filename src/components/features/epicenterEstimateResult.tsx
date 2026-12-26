"use client";

import { CircleAlert, Download, X } from "lucide-react";
import { iconButtonClassName, primaryButtonClassName } from "@/components/shared/formControls";
import { SectionBar } from "@/components/shared/sectionBar";
import { cn } from "@/lib/utils";
import type { EpicenterEstimateResult as EstimateResult } from "@/lib/hooks/use-epicenter-estimate";
import type { EpicenterCoordinates, EpicenterRadiusStats } from "@/lib/types/earthquake-report";

const format = (value: number | null | undefined, digits = 2) =>
  typeof value === "number" && Number.isFinite(value) ? value.toFixed(digits) : "Unavailable";

/** The estimates' symbols, drawn as their markers are on the map. */
function InitialSymbol() {
  return <span aria-hidden="true" className="size-3 shrink-0 rounded-full border-2 border-purple-700" />;
}

function RecalculatedSymbol() {
  return (
    <span aria-hidden="true" className="grid size-3 shrink-0 place-items-center">
      <span className="size-2.5 rotate-45 border-2 border-pagsubay-sky-700" />
    </span>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <dt className="text-xs text-pagsubay-slate-600">{label}</dt>
      <dd
        className={cn(
          "shrink-0 text-right text-sm tabular-nums",
          value === "Unavailable" ? "text-pagsubay-slate-500" : "text-pagsubay-slate-900",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function EstimateMetrics({
  title, symbol, center, deviation, radii, distance,
}: {
  title: string;
  symbol: React.ReactNode;
  center: EpicenterCoordinates;
  deviation?: EpicenterCoordinates | null;
  radii?: EpicenterRadiusStats | null;
  distance?: number | null;
}) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-xs font-semibold text-pagsubay-slate-700">
        {symbol}
        {title}
      </h3>
      <dl className="mt-1 divide-y divide-pagsubay-slate-100 border-y border-pagsubay-slate-100">
        <Metric label="Latitude (°)" value={format(center.h, 5)} />
        <Metric label="Longitude (°)" value={format(center.k, 5)} />
        <Metric label="Latitude SD (°)" value={format(deviation?.h, 5)} />
        <Metric label="Longitude SD (°)" value={format(deviation?.k, 5)} />
        <Metric label="Distance to published epicenter (km)" value={format(distance)} />
        <Metric label="Minimum radius (km)" value={format(radii?.min_km)} />
        <Metric label="Maximum radius (km)" value={format(radii?.max_km)} />
        <Metric label="Mean radius (km)" value={format(radii?.mean_km)} />
        <Metric label="Radius SD (km)" value={format(radii?.std_km)} />
      </dl>
    </div>
  );
}

export default function EpicenterEstimateResult({ result, onClose, legend, outOfRange }: {
  result: EstimateResult;
  onClose: () => void;
  /** Which symbols are on the map, for its legend. */
  legend: { initial: boolean; recalculated: boolean; outliers: boolean };
  /** Whether an estimate lies outside the map's range, so isn't drawn on it. */
  outOfRange: boolean;
}) {
  const { calculation, pdf } = result;
  return (
    <section aria-labelledby="estimate-result-title">
      <SectionBar id="estimate-result-title">Estimation result</SectionBar>
      <div className="flex flex-col gap-4 px-3 pb-4 pt-3">
        <div className="flex items-start gap-2">
          {pdf ? (
            <a href={pdf.url} download={pdf.filename} className={cn(primaryButtonClassName, "flex-1")}>
              <Download className="size-4" aria-hidden="true" />
              Download PDF
            </a>
          ) : (
            <p role="status" className="flex flex-1 items-start gap-2 text-xs leading-relaxed text-pagsubay-red-700">
              <CircleAlert className="mt-px size-4 shrink-0" aria-hidden="true" />
              The PDF could not be loaded. Run the estimation again to retry.
            </p>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close estimation result"
            className={iconButtonClassName}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-pagsubay-slate-700">On the map</h3>
          <ul className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-pagsubay-slate-700">
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-pagsubay-red-600 shadow-sm ring-2 ring-white" />
              Published epicenter
            </li>
            {legend.initial && (
              <li className="flex items-center gap-2">
                <InitialSymbol />
                Initial estimate
              </li>
            )}
            {legend.recalculated && (
              <li className="flex items-center gap-2">
                <RecalculatedSymbol />
                Recalculated estimate
              </li>
            )}
            {legend.outliers && (
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center rounded-full bg-purple-800 text-[9px] font-bold text-white">!</span>
                Outlier location
              </li>
            )}
          </ul>
          {outOfRange && (
            <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-pagsubay-red-700">
              <CircleAlert className="mt-px size-4 shrink-0" aria-hidden="true" />
              An estimate has coordinates outside the geographic range and cannot be displayed on the map.
            </p>
          )}
        </div>

        <dl className="divide-y divide-pagsubay-slate-100 border-y border-pagsubay-slate-100">
          <Metric label="Reporting stations" value={calculation.n_stations} />
          <Metric label="Outlier stations" value={calculation.outlier_stations.length} />
          <Metric label="Published radius SD (°)" value={format(calculation.measured_radii_std_deg, 5)} />
          <Metric label="Absolute radius SD difference (°)" value={format(calculation.absolute_d_deg, 5)} />
        </dl>
        <EstimateMetrics
          title="Initial estimate"
          symbol={<InitialSymbol />}
          center={calculation.initial_epicenter}
          deviation={calculation.initial_epicenter_std}
          radii={calculation.initial_radii_stats}
          distance={calculation.distance_to_measured_epicenter_km}
        />
        {calculation.recalculated_epicenter ? (
          <EstimateMetrics
            title="Recalculated estimate"
            symbol={<RecalculatedSymbol />}
            center={calculation.recalculated_epicenter}
            deviation={calculation.recalculated_epicenter_std}
            radii={calculation.recalculated_radii_stats}
            distance={calculation.recalculated_distance_to_measured_epicenter_km}
          />
        ) : (
          <p className="rounded-md border border-dashed border-pagsubay-slate-300 px-3 py-3 text-xs leading-relaxed text-pagsubay-slate-600">
            No recalculated estimate was returned. The initial estimate is available.
          </p>
        )}
      </div>
    </section>
  );
}
