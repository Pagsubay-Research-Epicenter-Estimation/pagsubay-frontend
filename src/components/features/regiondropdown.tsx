"use client";

import React from "react";
import type { RegionOption } from "@/lib/types/historical-catalog";
import { cn } from "@/lib/utils";

type RegionDropdownProps = {
  regions: RegionOption[];
  value: RegionOption;
  onRegionChange: (region: RegionOption) => void;
  className?: string;
};

export function RegionDropdown({
  regions,
  value,
  onRegionChange,
  className,
}: RegionDropdownProps) {
  return (
    <select
      value={value.name}
      onChange={(event) => {
        const nextRegion = regions.find(
          (region) => region.name === event.target.value,
        );
        if (nextRegion) onRegionChange(nextRegion);
      }}
      aria-label="Select region"
      className={cn(
        "h-full w-full rounded-md border border-pagsubay-slate-200 bg-white px-3 text-sm font-medium text-pagsubay-slate-700 shadow-xs outline-none focus:border-pagsubay-sky-600",
        className,
      )}
    >
      {regions.map((region) => (
        <option key={region.name} value={region.name}>
          {region.name}
        </option>
      ))}
    </select>
  );
}
