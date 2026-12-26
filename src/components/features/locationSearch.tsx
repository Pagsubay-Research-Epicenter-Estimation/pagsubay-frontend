"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { InputGroupAddon } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import {
  createLocationSearch,
  describeLocation,
  formatLocationLabel,
} from "@/lib/maps/location-search";
import type { LocationOption } from "@/lib/types/historical-catalog";
import { cn } from "@/lib/utils";

type LocationSearchProps = {
  locations: LocationOption[];
  value: LocationOption | null;
  onLocationChange: (location: LocationOption | null) => void;
  /** Shows a spinner in place of the search icon. */
  isLoading?: boolean;
  className?: string;
};

export function LocationSearch({
  locations,
  value,
  onLocationChange,
  isLoading = false,
  className,
}: LocationSearchProps) {
  const anchorRef = useComboboxAnchor();
  const search = useMemo(() => createLocationSearch(locations), [locations]);
  const [query, setQuery] = useState(() =>
    value ? formatLocationLabel(value) : "",
  );
  const matches = useMemo(
    () => search(value && query === formatLocationLabel(value) ? "" : query),
    [search, query, value],
  );

  return (
    <div ref={anchorRef} className={cn("h-full w-full", className)}>
      <Combobox
        items={locations}
        filteredItems={matches}
        value={value}
        onValueChange={onLocationChange}
        onInputValueChange={(nextQuery) => setQuery(nextQuery)}
        itemToStringLabel={formatLocationLabel}
        isItemEqualToValue={(item, selected) => item.id === selected.id}
        autoHighlight
      >
        <ComboboxInput
          placeholder="Search a region"
          aria-label="Search regions"
          title={value ? formatLocationLabel(value) : undefined}
          showClear
          // A long name ends in an ellipsis while the field isn't focused.
          className="h-full w-full rounded-md border-0 shadow-none [&_input]:text-ellipsis [&_input]:font-medium [&_input]:text-pagsubay-slate-700"
        >
          <InputGroupAddon align="inline-start">
            {isLoading ? <Spinner /> : <Search />}
          </InputGroupAddon>
        </ComboboxInput>

        <ComboboxContent anchor={anchorRef}>
          <ComboboxEmpty>No region matches &ldquo;{query.trim()}&rdquo;.</ComboboxEmpty>
          <ComboboxList>
            {(location: LocationOption) => (
              <ComboboxItem
                key={location.id}
                value={location}
                // Listed so people can see the place exists, but there is
                // no outline to highlight.
                disabled={!location.hasBoundary}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{location.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {describeLocation(location)}
                  </span>
                </span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
