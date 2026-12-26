"use client";

import { intensityLevel } from "@/lib/maps/intensity-observations";
import type { EarthquakeReportSummary } from "@/lib/types/earthquake-report";
import { cn } from "@/lib/utils";

/** An epicenter dot's size on the map: 16px at magnitude 5, growing to 34px by 7.8. */
export function epicenterSize(magnitude: number) {
  return Math.round(Math.min(34, Math.max(16, 16 + (magnitude - 5) * 6.5)));
}

/**
 * The quake token's size: its pin's, 12px bigger so that the magnitude on it
 * reads. The list, the report and a pin under the pointer or picked share it.
 */
export function tokenSize(magnitude: number) {
  return epicenterSize(magnitude) + 12;
}

/** The magnitude's size on a token: a third of the dot, and never under 11px. */
export function tokenFontSize(size: number) {
  return Math.max(11, Math.round(size * 0.34));
}

/**
 * The quake token: a red epicenter dot carrying its magnitude, drawn the same
 * in the list, the report panel and on the map's pins.
 */
export function QuakeToken({ magnitude, className }: { magnitude: number; className?: string }) {
  const size = tokenSize(magnitude);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-pagsubay-red-600 font-bold leading-none tabular-nums text-white shadow-[0_1px_2px_rgb(15_23_42/0.35)] ring-2 ring-white",
        className,
      )}
      style={{ width: size, height: size, fontSize: tokenFontSize(size) }}
    >
      {magnitude.toFixed(1)}
    </span>
  );
}

/** An intensity on the PEIS scale, in the scale's own colour: "VI" on yellow. */
export function PeisChip({ value, className }: { value: string | number; className?: string }) {
  const { label, color } = intensityLevel(String(value));
  return (
    <span className={cn("relative inline-grid h-5 min-w-6 place-items-center px-1", color, className)}>
      <span aria-hidden="true" className="absolute inset-0 rounded-[3px] bg-current ring-1 ring-inset ring-black/15" />
      <span className="relative text-[11px] font-bold leading-none text-pagsubay-slate-900">{label}</span>
    </span>
  );
}

const dayFormat = new Intl.DateTimeFormat("en-PH", {
  month: "short",
  day: "numeric",
  timeZone: "Asia/Manila",
});

/** "2026-06-08" → "Jun 8", read as a Philippine date. */
export function formatDay(date: string) {
  const parsed = new Date(`${date}T12:00:00+08:00`);
  return Number.isNaN(parsed.getTime()) ? date : dayFormat.format(parsed);
}

/** The month's quakes as rows, linked with the pins: hovering one lifts the other. */
export function QuakeList({
  reports,
  selectedId,
  onSelect,
  onHover,
}: {
  reports: EarthquakeReportSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  // The tokens differ in size, so they sit centred in a column as wide as the
  // biggest, and the rows' text lines up.
  const tokenColumn = Math.max(0, ...reports.map((report) => tokenSize(report.magnitude)));
  return (
    <ul aria-label="Earthquakes in this month and area" className="divide-y divide-pagsubay-slate-100">
      {reports.map((report) => {
        const strongest = Math.max(0, ...report.candidateIntensityLevels);
        return (
          <li key={report.id}>
            <button
              type="button"
              data-quake-row={report.id}
              aria-current={report.id === selectedId ? "true" : undefined}
              onClick={() => onSelect(report.id)}
              onPointerEnter={() => onHover(report.id)}
              onPointerLeave={() => onHover(null)}
              onFocus={() => onHover(report.id)}
              onBlur={() => onHover(null)}
              className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors duration-150 hover:bg-pagsubay-slate-50 active:bg-pagsubay-sky-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pagsubay-sky-600 aria-current:bg-pagsubay-sky-50"
            >
              <span className="grid shrink-0 place-items-center" style={{ width: tokenColumn }}>
                <QuakeToken magnitude={report.magnitude} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[13px] font-medium leading-snug text-pagsubay-slate-800">
                  {report.location}
                </span>
                <span className="mt-0.5 block text-xs tabular-nums text-pagsubay-slate-600">
                  {formatDay(report.date)} · {report.time} PHT
                </span>
              </span>
              {strongest > 0 ? (
                <span title="Strongest reported intensity">
                  <span className="sr-only">Strongest reported intensity </span>
                  <PeisChip value={strongest} />
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
