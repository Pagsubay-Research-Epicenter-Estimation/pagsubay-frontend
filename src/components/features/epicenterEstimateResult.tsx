"use client";

import { Download, X } from "lucide-react";
import type { EpicenterEstimateResult as EstimateResult } from "@/lib/hooks/use-epicenter-estimate";
import type { EpicenterCoordinates, EpicenterRadiusStats } from "@/lib/types/earthquake-report";

const format = (value: number | null | undefined, digits = 2) =>
  typeof value === "number" && Number.isFinite(value) ? value.toFixed(digits) : "Unavailable";

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between gap-2 text-xs">
      <dt className="text-pagsubay-slate-600">{label}</dt>
      <dd className="text-right font-medium text-pagsubay-slate-900">{value}</dd>
    </div>
  );
}

function EstimateMetrics({
  title, center, deviation, radii, distance,
}: {
  title: string;
  center: EpicenterCoordinates;
  deviation?: EpicenterCoordinates | null;
  radii?: EpicenterRadiusStats | null;
  distance?: number | null;
}) {
  return (
    <section className="space-y-2 rounded-md border border-pagsubay-slate-200 bg-white p-3">
      <h4 className="text-xs font-bold text-pagsubay-slate-800">{title}</h4>
      <dl className="space-y-1.5">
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
    </section>
  );
}

export default function EpicenterEstimateResult({ result, onClose }: {
  result: EstimateResult;
  onClose: () => void;
}) {
  const { calculation, pdf } = result;
  return (
    <section className="mt-4 space-y-3 border-t border-pagsubay-slate-200 pt-4" aria-label="Epicenter estimation result">
      <div className="flex items-center justify-between gap-2">
        <h3 aria-live="polite" className="text-sm font-semibold text-pagsubay-slate-800">Estimation result</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close estimation result"
          className="rounded p-1 text-pagsubay-slate-600 hover:bg-pagsubay-slate-200"
        >
          <X className="size-4" />
        </button>
      </div>
      {pdf ? (
        <a
          href={pdf.url}
          download={pdf.filename}
          className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-md bg-pagsubay-sky-600 px-3 text-sm font-semibold text-white hover:bg-pagsubay-sky-700"
        >
          <Download className="size-4" /> Download PDF
        </a>
      ) : (
        <p role="status" className="text-xs text-pagsubay-red-700">The PDF could not be loaded. Run the estimation again to retry.</p>
      )}
      <dl className="space-y-1.5 rounded-md bg-white p-3">
        <Metric label="Reporting stations" value={calculation.n_stations} />
        <Metric label="Outlier stations" value={calculation.outlier_stations.length} />
        <Metric label="Published radius SD (°)" value={format(calculation.measured_radii_std_deg, 5)} />
        <Metric label="Absolute radius SD difference (°)" value={format(calculation.absolute_d_deg, 5)} />
      </dl>
      <EstimateMetrics
        title="Initial estimate"
        center={calculation.initial_epicenter}
        deviation={calculation.initial_epicenter_std}
        radii={calculation.initial_radii_stats}
        distance={calculation.distance_to_measured_epicenter_km}
      />
      {calculation.recalculated_epicenter ? (
        <EstimateMetrics
          title="Recalculated estimate"
          center={calculation.recalculated_epicenter}
          deviation={calculation.recalculated_epicenter_std}
          radii={calculation.recalculated_radii_stats}
          distance={calculation.recalculated_distance_to_measured_epicenter_km}
        />
      ) : (
        <p className="rounded-md bg-white p-3 text-xs text-pagsubay-slate-600">No recalculated estimate was returned. The initial estimate is available.</p>
      )}
    </section>
  );
}
