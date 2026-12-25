"use client";

import { ChevronLeft, ChevronRight, Crosshair, Map } from "lucide-react";
import { useEarthquakeReport } from "@/lib/queries/earthquake-report-queries";
import { intensityLevel } from "@/lib/maps/intensity-observations";
import type { EarthquakeReportSummary, IntensityObservation } from "@/lib/types/earthquake-report";

type IntensityReportPanelProps = {
  /** The selected epicenter, from GET /earthquake-reports. */
  report: EarthquakeReportSummary;
  currentIndex: number;
  totalReports: number;
  onPrevious: () => void;
  onNext: () => void;
  onExplore: (observations: IntensityObservation[], startEstimation?: boolean) => void;
};

function ReportMetric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div>
      <p className="text-xs font-bold text-pagsubay-slate-800">{label}</p>
      <p className="text-xs text-pagsubay-slate-900">{value}</p>
    </div>
  );
}


function formatOccurredAt(report: EarthquakeReportSummary) {
  if (!report.occurredAt) return `${report.date} ${report.time}`.trim();
  const formatted = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "Asia/Manila",
  }).format(new Date(report.occurredAt));
  return `${formatted} PHT`;
}

export default function IntensityReportPanel({
  report,
  currentIndex,
  totalReports,
  onPrevious,
  onNext,
  onExplore,
}: IntensityReportPanelProps) {
  // GET /earthquake-reports/:id: depth, place names and felt reports.
  const { data: detail, isLoading, error } = useEarthquakeReport(report.id);
  const observations = detail?.intensityObservations ?? [];
  const place = detail
    ? [detail.city, detail.province, detail.region].filter(Boolean).join(", ")
    : "";

  return (
    <aside className="flex h-full min-h-0 w-full flex-col bg-pagsubay-slate-100 lg:w-[330px]">
      <div className="flex h-15 shrink-0 items-center justify-between border-b border-pagsubay-slate-300 px-5">
        <h2 className="text-base font-bold text-pagsubay-slate-900">
          Intensity Report
        </h2>

        <div className="flex items-center overflow-hidden rounded-md border border-pagsubay-slate-300 bg-white">
          <span className="px-3 text-[10px] text-pagsubay-slate-600">
            {currentIndex + 1} of {totalReports}
          </span>
          <button
            type="button"
            onClick={onPrevious}
            className="flex size-8 items-center justify-center border-l border-pagsubay-slate-300 text-pagsubay-slate-600 hover:bg-pagsubay-slate-100"
            aria-label="Previous earthquake"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            className="flex size-8 items-center justify-center border-l border-pagsubay-slate-300 text-pagsubay-slate-600 hover:bg-pagsubay-slate-100"
            aria-label="Next earthquake"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <button
        type="button"
        disabled={observations.length === 0 || isLoading}
        onClick={() => onExplore(observations)}
        className="mx-5 mt-4 inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-pagsubay-sky-600 px-3 text-sm font-semibold text-white hover:bg-pagsubay-sky-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600"
      >
        <Map className="size-4" />
        Explore Intensity Map
      </button>
      <button
        type="button"
        disabled={!detail || isLoading}
        onClick={() => onExplore(observations, true)}
        className="mx-5 mt-2 inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-md border border-pagsubay-sky-600 bg-white px-3 text-sm font-semibold text-pagsubay-sky-700 hover:bg-pagsubay-slate-200 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600"
      >
        <Crosshair className="size-4" />
        Estimate Epicenter
      </button>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
        <ReportMetric label="Event ID" value={report.eventId ?? "None"} />
        <ReportMetric label="Epicenter location" value={report.location} />
        {place && <ReportMetric label="City / Province / Region" value={place} />}
        <ReportMetric label="Date and time" value={formatOccurredAt(report)} />

        <div className="grid grid-cols-2 gap-x-8 gap-y-4">
          <ReportMetric label="Latitude (°N)" value={report.latitude.toFixed(2)} />
          <ReportMetric label="Longitude (°E)" value={report.longitude.toFixed(2)} />
          <ReportMetric
            label="Depth (km)"
            value={
              isLoading ? "…" : detail?.depth != null ? detail.depth.toFixed(2) : "Unknown"
            }
          />
          <ReportMetric label="Magnitude" value={report.magnitude.toFixed(1)} />
        </div>

        <div>
          <p className="text-xs font-bold text-pagsubay-slate-800">
            Reported intensities{detail ? ` (${observations.length})` : ""}
          </p>
          {isLoading ? (
            <p className="text-xs text-pagsubay-slate-600">Loading…</p>
          ) : error ? (
            <p className="text-xs text-pagsubay-red-700">{error.message}</p>
          ) : observations.length === 0 ? (
            <p className="text-xs text-pagsubay-slate-600">
              No reported intensities for this earthquake.
            </p>
          ) : (
            <ul className="mt-1 divide-y divide-pagsubay-slate-200 rounded-md bg-white">
              {observations.map((observation) => {
                const { label } = intensityLevel(observation.reportedIntensity);
                return (
                  <li
                    key={observation.id}
                    className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                  >
                    <span className="text-pagsubay-slate-900">
                      {observation.location ?? "Unknown place"}
                    </span>
                    <span className="shrink-0 font-normal text-pagsubay-slate-800">
                      {label === "Unknown" ? observation.reportedIntensity ?? "Unknown" : label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
