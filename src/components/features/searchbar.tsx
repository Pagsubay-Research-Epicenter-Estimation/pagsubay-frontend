"use client";

import { ListFilter, Search } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { secondaryButton, textInput } from "@/components/features/managementUi";
import { cn } from "@/lib/utils";
import Filter, { FILTER_TITLE_ID, useActiveFilterCount } from "./filter";

// SearchBar component with an optional Filters button.
// Use the `type` prop to choose whether the Filters button is shown.
// Example usage:
// <SearchBar
//  type="filter"
//  value={search}
//  onChange={(e) => setSearch(e.target.value)}
//  label="Search users"
// />
//
interface SearchBarProps {
  type?: "default" | "filter";
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  /** The field's accessible name. */
  label?: string;
  placeholder?: string;
}

export default function SearchBar({
  type = "filter",
  value,
  onChange,
  label = "Search",
  placeholder = "Search",
}: SearchBarProps) {
  return (
    <div className="flex w-full items-center gap-2 sm:w-auto">
      <div className="relative min-w-0 flex-1 sm:w-80 sm:flex-none">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-pagsubay-slate-500"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label={label}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={cn(textInput, "pl-9")}
        />
      </div>

      {type === "filter" ? <FilterButton /> : null}
    </div>
  );
}

/**
 * Opens the filters in a popover. It stays open while options are picked
 * and closes on Escape or a click outside it.
 */
function FilterButton() {
  const activeCount = useActiveFilterCount();

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          secondaryButton,
          "px-3 data-[state=open]:border-pagsubay-sky-600 data-[state=open]:bg-pagsubay-sky-50",
        )}
      >
        <ListFilter className="size-4" aria-hidden="true" />
        Filters
        {activeCount > 0 ? (
          <>
            <span
              aria-hidden="true"
              className="grid h-5 min-w-5 place-items-center rounded-full bg-pagsubay-sky-700 px-1.5 text-xs font-semibold leading-none tabular-nums text-white"
            >
              {activeCount}
            </span>
            <span className="sr-only">, {activeCount} active</span>
          </>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-labelledby={FILTER_TITLE_ID}
        className="w-80 max-w-[calc(100vw-1.5rem)] border-pagsubay-slate-200 p-0 shadow-lg motion-reduce:animate-none!"
      >
        <Filter />
      </PopoverContent>
    </Popover>
  );
}
