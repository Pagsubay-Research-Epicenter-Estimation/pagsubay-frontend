"use client";

import { useEffect, useRef } from "react";
import {
  iconButtonClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/components/shared/formControls";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Crosshair,
  Map as MapIcon,
  RotateCw,
} from "lucide-react";
import { PeisChip, QuakeToken } from "@/components/features/quakeList";
import { SectionBar, type PanelCloseAction } from "@/components/shared/sectionBar";
import { useEarthquakeReport } from "@/lib/queries/earthquake-report-queries";
import { intensityLevel } from "@/lib/maps/intensity-observations";
import { cn } from "@/lib/utils";
import type { EarthquakeReportSummary, IntensityObservation } from "@/lib/types/earthquake-report";

type IntensityReportPanelProps = {
  /** The selected epicenter, from GET /earthquake-reports. */
  report: EarthquakeReportSummary;
  currentIndex: number;
  totalReports: number;
  onPrevious: () => void;
  onNext: () => void;
  onExplore: (observations: IntensityObservation[], startEstimation?: boolean) => void;
  /** Back to the month's list, which the report replaced. */
  onBack: React.MouseEventHandler<HTMLButtonElement>;
  /** Opened from the list: the panel takes the focus, so the keyboard follows. */
  focusOnOpen?: boolean;
  /** Tucks the whole panel away, from the bar's right end. */
  close?: PanelCloseAction;
};

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeZone: "Asia/Manila",
});
// 24-hour, to the minute, as the quake list and the map's pins give the time.
const timeFormat = new Intl.DateTimeFormat("en-PH", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Manila",
});

/** When the quake happened, in Philippine time: "Jun 28, 2026 · 10:11 PHT". */
export function formatOccurredAt(report: EarthquakeReportSummary) {
  const occurredAt = report.occurredAt ? new Date(report.occurredAt) : null;
  if (!occurredAt || Number.isNaN(occurredAt.getTime())) {
    return [report.date, report.time && `${report.time} PHT`].filter(Boolean).join(" · ");
  }
  return `${dateFormat.format(occurredAt)} · ${timeFormat.format(occurredAt)} PHT`;
}

/**
 * The quake token beside the quake's place and time, as its row in the
 * sidebar list draws it: the header of the report and of the explorer.
 */
export function QuakeHeading({ report }: { report: EarthquakeReportSummary }) {
  return (
    <div className="flex items-center gap-3">
      <QuakeToken magnitude={report.magnitude} />
      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-semibold leading-tight text-balance text-pagsubay-slate-900">
          <span className="sr-only">Magnitude {report.magnitude.toFixed(1)}, </span>
          {report.location}
        </h3>
        <p className="mt-0.5 text-xs tabular-nums text-pagsubay-slate-600">
          {formatOccurredAt(report)}
        </p>
      </div>
    </div>
  );
}

function Detail({
  label,
  children,
  wide = false,
  pending = false,
}: {
  label: string;
  children: React.ReactNode;
  /** Spans both columns, for longer values. */
  wide?: boolean;
  /** Not loaded yet, or not loaded at all. */
  pending?: boolean;
}) {
  return (
    <div className={wide ? "col-span-2" : undefined}>
      <dt className="text-xs font-semibold text-pagsubay-slate-600">{label}</dt>
      <dd
        className={cn(
          "mt-0.5 tabular-nums wrap-break-word",
          // The four figures lead, as on a bulletin; the wide rows are context.
          wide ? "text-sm" : "text-base font-medium",
          pending ? "text-pagsubay-slate-500" : "text-pagsubay-slate-900",
        )}
      >
        {children}
      </dd>
    </div>
  );
}

export default function IntensityReportPanel({
  report,
  currentIndex,
  totalReports,
  onPrevious,
  onNext,
  onExplore,
  onBack,
  focusOnOpen = false,
  close,
}: IntensityReportPanelProps) {
  // GET /earthquake-reports/:id: depth, place names and felt reports.
  const { data: detail, isLoading, isFetching, error, refetch } = useEarthquakeReport(report.id);
  const observations = detail?.intensityObservations ?? [];
  const place = detail
    ? [detail.city, detail.province, detail.region].filter(Boolean).join(", ")
    : "";
  /** What the details loaded from the quake's own record say until they arrive. */
  const detailState = detail ? null : isLoading ? "Loading…" : error ? "Couldn't load" : null;

  const panelRef = useRef<HTMLElement>(null);
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const isFirst = currentIndex <= 0;
  const isLast = currentIndex >= totalReports - 1;

  // An arrow is disabled at its end of the list. Before it is, focus moves to
  // the other arrow, so that the keyboard isn't left on a dead button.
  const showPrevious = () => {
    onPrevious();
    if (currentIndex - 1 <= 0) nextRef.current?.focus();
  };
  const showNext = () => {
    onNext();
    if (currentIndex + 1 >= totalReports - 1) previousRef.current?.focus();
  };

  useEffect(() => {
    if (focusOnOpen) panelRef.current?.focus();
  }, [focusOnOpen]);

  return (
    <aside
      ref={panelRef}
      tabIndex={-1}
      aria-labelledby="report-title"
      className="size-full overflow-y-auto bg-white outline-none lg:flex lg:flex-col lg:overflow-y-hidden"
    >
      {/* Stays in view on a desktop while the details scroll beneath it. */}
      <div className="lg:shrink-0 lg:border-b lg:border-pagsubay-slate-200">
        <SectionBar
          id="report-title"
          back={{ label: "Back to the list", onClick: onBack }}
          close={close}
        >
          Intensity report
        </SectionBar>
        <div className="flex flex-col gap-3 px-3 pb-3 pt-3">
          <div className="flex items-center gap-2">
            <button
              ref={previousRef}
              type="button"
              disabled={isFirst}
              onClick={showPrevious}
              className={iconButtonClassName}
              aria-label="Previous earthquake in the list"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <p
              aria-live="polite"
              className="min-w-0 flex-1 text-center text-sm tabular-nums text-pagsubay-slate-700"
            >
              Earthquake {currentIndex + 1} of {totalReports}
              <span className="sr-only">: {report.location}</span>
            </p>
            <button
              ref={nextRef}
              type="button"
              disabled={isLast}
              onClick={showNext}
              className={iconButtonClassName}
              aria-label="Next earthquake in the list"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
          <QuakeHeading report={report} />
        </div>
      </div>

      <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        <div className="flex flex-col gap-4 px-3 pb-4 pt-3">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={observations.length === 0 || isLoading}
              onClick={() => onExplore(observations)}
              className={primaryButtonClassName}
            >
              <MapIcon className="size-4" aria-hidden="true" />
              Explore Intensity Map
            </button>
            <button
              type="button"
              disabled={!detail || isLoading}
              onClick={() => onExplore(observations, true)}
              className={secondaryButtonClassName}
            >
              <Crosshair className="size-4" aria-hidden="true" />
              Estimate Epicenter
            </button>
          </div>

          {/* After a PHIVOLCS bulletin: magnitude and depth, then where. */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            <Detail label="Magnitude">{report.magnitude.toFixed(1)}</Detail>
            <Detail label="Depth (km)" pending={detailState !== null}>
              {detailState ?? (detail?.depth != null ? detail.depth.toFixed(2) : "Unknown")}
            </Detail>
            <Detail label="Latitude (°N)">{report.latitude.toFixed(2)}</Detail>
            <Detail label="Longitude (°E)">{report.longitude.toFixed(2)}</Detail>
            <Detail label="City / Province / Region" wide pending={detailState !== null}>
              {detailState ?? (place || "Unknown")}
            </Detail>
            <Detail label="Event ID" wide>{report.eventId ?? "None"}</Detail>
          </dl>
        </div>

        <section aria-labelledby="report-intensities">
          <SectionBar id="report-intensities">
            Reported intensities{detail ? ` (${observations.length})` : ""}
          </SectionBar>

          {isLoading ? (
            <div className="px-3 pb-4 pt-3">
              <p role="status" className="text-xs text-pagsubay-slate-600">
                Loading the reported intensities…
              </p>
              <ul aria-hidden="true" className="mt-3 flex flex-col gap-3.5">
                {[0, 1, 2].map((row) => (
                  <li key={row} className="flex items-center justify-between gap-6">
                    <span className="h-3.5 flex-1 rounded bg-pagsubay-slate-200 motion-safe:animate-pulse" />
                    <span className="h-5 w-7 rounded-[3px] bg-pagsubay-slate-200 motion-safe:animate-pulse" />
                  </li>
                ))}
              </ul>
            </div>
          ) : error && !detail ? (
            <div className="flex flex-col items-start gap-3 px-3 pb-4 pt-3">
              <div role="alert" className="flex items-start gap-2">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-pagsubay-red-700" aria-hidden="true" />
                <div>
                  <p className="text-sm text-pagsubay-slate-800">
                    Couldn&apos;t load the reported intensities.
                  </p>
                  <p className="mt-0.5 text-xs text-pagsubay-slate-600">{error.message}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={isFetching}
                onClick={() => void refetch()}
                className={secondaryButtonClassName}
              >
                <RotateCw
                  className={cn("size-4", isFetching && "motion-safe:animate-spin")}
                  aria-hidden="true"
                />
                {isFetching ? "Trying again…" : "Try again"}
              </button>
            </div>
          ) : observations.length === 0 ? (
            <p className="mx-3 mb-4 mt-3 rounded-md border border-dashed border-pagsubay-slate-300 px-3 py-3 text-xs leading-relaxed text-pagsubay-slate-600">
              No reported intensities for this earthquake, so there is no
              intensity map to explore.
            </p>
          ) : (
            <ul className="divide-y divide-pagsubay-slate-100 pb-3 pt-1">
              {observations.map((observation) => {
                const { label } = intensityLevel(observation.reportedIntensity);
                return (
                  <li
                    key={observation.id}
                    className="flex items-center justify-between gap-3 px-3 py-2"
                  >
                    <span className="min-w-0 text-sm text-pagsubay-slate-900 wrap-break-word">
                      {observation.location ?? "Unknown place"}
                    </span>
                    <span className="shrink-0">
                      <span className="sr-only">Intensity </span>
                      {label === "Unknown" ? (
                        <span className="text-xs text-pagsubay-slate-600">
                          {observation.reportedIntensity?.trim() || "Unknown"}
                        </span>
                      ) : (
                        <PeisChip value={label} />
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </aside>
  );
}
