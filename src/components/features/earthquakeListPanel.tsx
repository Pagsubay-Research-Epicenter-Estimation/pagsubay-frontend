"use client";

import { ChevronLeft, ChevronRight, CircleAlert, RotateCw } from "lucide-react";
import { QuakeList } from "@/components/features/quakeList";
import { SectionBar, type PanelCloseAction } from "@/components/shared/sectionBar";
import {
  iconButtonClassName,
  secondaryButtonClassName,
} from "@/components/shared/formControls";
import type { EarthquakeReportSummary } from "@/lib/types/earthquake-report";
import { cn } from "@/lib/utils";

/** The id of the panel, which takes the focus back from the location details. */
export const QUAKE_LIST_PANEL_ID = "quake-list-panel";

export type QuakeListStatus = "no-region" | "loading" | "error" | "ready";

const NOTE =
  "m-3 rounded-md border border-dashed border-pagsubay-slate-300 px-3 py-3 text-xs leading-relaxed text-pagsubay-slate-600";

type EarthquakeListPanelProps = {
  status: QuakeListStatus;
  /** "Sep 2020". */
  monthLabel: string;
  /** The radius applied, "150 km". */
  radiusLabel: string;
  reports: EarthquakeReportSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  /** Null where there is no month to go to. */
  onPreviousMonth: (() => void) | null;
  onNextMonth: (() => void) | null;
  onRetry: () => void;
  isRetrying: boolean;
  /** Tucks the whole panel away, from the bar's right end. */
  close?: PanelCloseAction;
};

/**
 * The right-hand panel's first view: the month's earthquakes, newest first,
 * under a month pager, as the old map's pager had it. Picking one, here or
 * on the map, opens its report in the panel in place of the list.
 */
export function EarthquakeListPanel({
  status,
  monthLabel,
  radiusLabel,
  reports,
  selectedId,
  onSelect,
  onHover,
  onPreviousMonth,
  onNextMonth,
  onRetry,
  isRetrying,
  close,
}: EarthquakeListPanelProps) {
  const count = `${reports.length} earthquake${reports.length === 1 ? "" : "s"}`;
  const summary =
    status === "no-region"
      ? "Choose a region first"
      : status === "loading"
        ? "Loading…"
        : status === "error"
          ? "Not loaded"
          : `${count} within ${radiusLabel}`;

  return (
    <section
      id={QUAKE_LIST_PANEL_ID}
      tabIndex={-1}
      aria-labelledby="quakes-title"
      className="flex size-full flex-col bg-white outline-none"
    >
      <div className="shrink-0 border-b border-pagsubay-slate-200">
        <SectionBar id="quakes-title" close={close}>
          Earthquakes
        </SectionBar>
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button
            type="button"
            disabled={!onPreviousMonth}
            onClick={onPreviousMonth ?? undefined}
            className={iconButtonClassName}
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <p aria-live="polite" className="min-w-0 flex-1 text-center">
            <span className="block text-sm font-semibold tabular-nums text-pagsubay-slate-900">
              {monthLabel}
            </span>
            <span className="block text-xs text-pagsubay-slate-600">{summary}</span>
          </p>
          <button
            type="button"
            disabled={!onNextMonth}
            onClick={onNextMonth ?? undefined}
            className={iconButtonClassName}
            aria-label="Next month"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {status === "no-region" ? (
          <p className={NOTE}>
            Search a region in the bar above. Its earthquakes for the month will
            be listed here and pinned on the map.
          </p>
        ) : status === "loading" ? (
          <ul aria-hidden="true" className="flex flex-col gap-3 px-3 py-3">
            {[0, 1, 2].map((row) => (
              <li key={row} className="flex items-center gap-3">
                <span className="size-8 shrink-0 rounded-full bg-pagsubay-slate-200 motion-safe:animate-pulse" />
                <span className="flex flex-1 flex-col gap-1.5">
                  <span className="h-3 w-4/5 rounded bg-pagsubay-slate-200 motion-safe:animate-pulse" />
                  <span className="h-2.5 w-2/5 rounded bg-pagsubay-slate-100 motion-safe:animate-pulse" />
                </span>
              </li>
            ))}
          </ul>
        ) : status === "error" ? (
          <div className="flex flex-col items-start gap-3 p-3">
            <p role="alert" className="flex items-start gap-2 text-sm text-pagsubay-slate-800">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-pagsubay-red-700" aria-hidden="true" />
              Couldn&apos;t load the earthquakes for {monthLabel}.
            </p>
            <button
              type="button"
              disabled={isRetrying}
              onClick={onRetry}
              className={secondaryButtonClassName}
            >
              <RotateCw
                className={cn("size-4", isRetrying && "motion-safe:animate-spin")}
                aria-hidden="true"
              />
              {isRetrying ? "Trying again…" : "Try again"}
            </button>
          </div>
        ) : reports.length === 0 ? (
          <p className={NOTE}>
            No earthquakes in {monthLabel} within {radiusLabel}. Try a wider
            radius, or another month with the arrows above.
          </p>
        ) : (
          <div className="pb-3">
            <QuakeList
              reports={reports}
              selectedId={selectedId}
              onSelect={onSelect}
              onHover={onHover}
            />
          </div>
        )}
      </div>
    </section>
  );
}
