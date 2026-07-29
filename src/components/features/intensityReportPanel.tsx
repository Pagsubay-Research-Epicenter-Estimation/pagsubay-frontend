"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { EpicenterReport } from "@/lib/config/historicalCatalog";

type IntensityReportPanelProps = {
  report: EpicenterReport;
  currentIndex: number;
  totalReports: number;
  onPrevious: () => void;
  onNext: () => void;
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

export default function IntensityReportPanel({
  report,
  currentIndex,
  totalReports,
  onPrevious,
  onNext,
}: IntensityReportPanelProps) {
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
            aria-label="Previous report"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            className="flex size-8 items-center justify-center border-l border-pagsubay-slate-300 text-pagsubay-slate-600 hover:bg-pagsubay-slate-100"
            aria-label="Next report"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
        <ReportMetric label="Location" value={report.location} />
        <ReportMetric label="Timestamp" value={report.timestamp} />

        <div className="grid grid-cols-2 gap-x-8 gap-y-4">
          <ReportMetric
            label="Latitude (°N)"
            value={report.latitude.toFixed(2)}
          />
          <ReportMetric
            label="Longitude (°E)"
            value={report.longitude.toFixed(2)}
          />
          <ReportMetric label="Depth (km)" value={report.depthKm.toFixed(2)} />
          <ReportMetric label="Magnitude" value={report.magnitude} />
        </div>

        <div>
          <p className="text-xs font-bold text-pagsubay-slate-800">Notes</p>
          <p className="text-xs leading-snug text-pagsubay-slate-900">
            {report.notes}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-8">
          <ReportMetric label="Submitted by" value={report.submittedBy} />
          <ReportMetric label="Status" value={report.status} />
        </div>
      </div>

      <div className="flex shrink-0 justify-end gap-4 px-5 py-5">
        <button
          type="button"
          className="h-9 rounded-md bg-pagsubay-red-700 px-5 text-xs font-semibold text-white hover:bg-pagsubay-red-800"
        >
          Reject Report
        </button>
        <button
          type="button"
          className="h-9 rounded-md bg-pagsubay-sky-700 px-5 text-xs font-semibold text-white hover:bg-pagsubay-sky-800"
        >
          Approve Report
        </button>
      </div>
    </aside>
  );
}
