"use client";

import { CalendarDays, CircleDashed } from "lucide-react";
import { LocationSearch } from "@/components/features/locationSearch";
import { MonthFilter } from "@/components/features/monthFilter";
import { RadiusDropdown } from "@/components/features/radiusdropdown";
import { HISTORICAL_CATALOG_RADIUS_LIMITS } from "@/lib/config/historical-catalog";
import { HISTORICAL_CATALOG_REGION_LOCATIONS } from "@/data/locations";
import type { LocationOption, RadiusUnit } from "@/lib/types/historical-catalog";
import { cn } from "@/lib/utils";

/**
 * A field on the white bar, as the app's inputs are: an outline that darkens
 * on hover, and turns sky with a soft ring while anything in it has the focus.
 */
const FIELD =
  "h-10 rounded-md border border-pagsubay-slate-300 bg-white transition-[border-color,box-shadow] duration-150 ease-out hover:not-focus-within:border-pagsubay-slate-400 focus-within:border-pagsubay-sky-600 focus-within:ring-2 focus-within:ring-pagsubay-sky-600/20 motion-reduce:transition-none";

/** A field's icon, shown where the bar has room for it. */
const FIELD_ICON = "ml-3 hidden size-4 shrink-0 text-pagsubay-slate-500 @min-[960px]:block";

const CONFIRM =
  "h-10 shrink-0 rounded-md border px-4 text-sm font-semibold transition-[color,background-color,border-color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 disabled:cursor-not-allowed disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100";
/** Nothing waiting to apply: outlined, as a secondary button; greyed while there is no region. */
const CONFIRM_READY =
  "border-pagsubay-slate-300 bg-white text-pagsubay-slate-800 hover:bg-pagsubay-slate-50 active:bg-pagsubay-slate-100 disabled:border-pagsubay-slate-200 disabled:bg-pagsubay-slate-50 disabled:text-pagsubay-slate-500";
/** A radius typed in and not applied yet: the sky primary, to say it wants pressing. */
const CONFIRM_PENDING =
  "border-pagsubay-sky-700 bg-pagsubay-sky-700 text-white hover:border-pagsubay-sky-800 hover:bg-pagsubay-sky-800 active:bg-pagsubay-sky-900";

type CatalogSearchProps = {
  location: LocationOption | null;
  onLocationChange: (location: LocationOption | null) => void;
  /** The region's outline is loading. */
  isLocationLoading: boolean;
  /** The radius the field starts with. */
  initialRadius: { value: number; unit: RadiusUnit };
  onRadiusChange: (value: number, unit: RadiusUnit) => void;
  month: string;
  onMonthChange: (month: string) => void;
  /** A region's outline has loaded, so there is somewhere to search. */
  canConfirm: boolean;
  /** The radius typed in while it differs from the one applied, as "20 km"; otherwise null. */
  pendingRadius: string | null;
  onConfirm: () => void;
};

/**
 * The Historical Catalog's search, in the top bar, in the order the old map
 * had it across its top: region, radius, month, then Confirm. A region or a
 * month applies as soon as it is picked; Confirm applies a radius typed in.
 * The fields go by the room the bar gives them, which the panel beside it
 * takes from 1024px: one line from 620px, where the region field still gets
 * 200px, and narrower than that they pair up, region and radius, then month
 * and Confirm.
 */
export function CatalogSearch({
  location,
  onLocationChange,
  isLocationLoading,
  initialRadius,
  onRadiusChange,
  month,
  onMonthChange,
  canConfirm,
  pendingRadius,
  onConfirm,
}: CatalogSearchProps) {
  // Before there is a region, a typed radius has nowhere to apply.
  const isPending = pendingRadius !== null && canConfirm;

  return (
    <div
      role="search"
      aria-label="Earthquake search"
      className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-2 px-3 pb-3 pt-2 lg:py-2 @min-[620px]:flex @min-[620px]:items-center"
    >
      {/* The field's ring stands for the search box's own one. */}
      <div className={cn(FIELD, "@min-[620px]:min-w-0 @min-[620px]:max-w-md @min-[620px]:flex-1 [&_[data-slot=input-group]]:ring-0!")}>
        <LocationSearch
          locations={HISTORICAL_CATALOG_REGION_LOCATIONS}
          value={location}
          onLocationChange={onLocationChange}
          isLoading={isLocationLoading}
        />
      </div>

      <RadiusDropdown
        inputId="map-radius"
        label=""
        defaultValue={initialRadius.value}
        defaultUnit={initialRadius.unit}
        min={HISTORICAL_CATALOG_RADIUS_LIMITS.min}
        max={HISTORICAL_CATALOG_RADIUS_LIMITS.max}
        onRadiusChange={onRadiusChange}
        // Dashed, as the radius is drawn on the map.
        leading={<CircleDashed className={FIELD_ICON} aria-hidden="true" />}
        className="relative w-32 @min-[720px]:w-36 @min-[960px]:w-44"
        controlClassName="hover:not-focus-within:border-pagsubay-slate-400 has-[input[aria-invalid=true]]:border-pagsubay-red-600"
        inputClassName="@min-[960px]:pl-2"
        stepperClassName="@max-[720px]:hidden"
        hintClassName="absolute right-0 top-full z-10 mt-1.5 w-max max-w-56 rounded-md bg-white px-2.5 py-1.5 font-medium text-pagsubay-red-700 shadow-md ring-1 ring-pagsubay-red-600/30"
      />

      <div className={cn(FIELD, "flex items-center @min-[620px]:w-40 @min-[960px]:w-52")}>
        <CalendarDays className={FIELD_ICON} aria-hidden="true" />
        <div className="h-full min-w-0 flex-1">
          <MonthFilter value={month} onChange={onMonthChange} />
        </div>
      </div>

      <button
        type="button"
        disabled={!canConfirm}
        onClick={onConfirm}
        aria-label={isPending ? `Confirm ${pendingRadius}` : undefined}
        className={cn(CONFIRM, isPending ? CONFIRM_PENDING : CONFIRM_READY)}
      >
        Confirm
      </button>
    </div>
  );
}
