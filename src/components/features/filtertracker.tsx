"use client";

import { X } from "lucide-react";
import { useUserFilterStore } from "@/stores/useFilterStore";

export type AppliedFilter = { label: string; onRemove: () => void };

/** The sorts and filters in use, each removable with one click. */
export default function FilterTracker() {
  const {
    lastNameSort,
    firstNameSort,
    roles,
    statuses,
    resetSort,
    toggleRole,
    toggleStatus,
  } = useUserFilterStore();

  const appliedFilters: AppliedFilter[] = [];

  if (lastNameSort) {
    appliedFilters.push({
      label: `Last Name: ${lastNameSort}`,
      onRemove: () => resetSort("last"),
    });
  }

  if (firstNameSort) {
    appliedFilters.push({
      label: `First Name: ${firstNameSort}`,
      onRemove: () => resetSort("first"),
    });
  }

  roles.forEach((role) => {
    appliedFilters.push({
      label: `Role: ${role}`,
      onRemove: () => toggleRole(role),
    });
  });

  statuses.forEach((status) => {
    appliedFilters.push({
      label: `Status: ${status}`,
      onRemove: () => toggleStatus(status),
    });
  });

  return <AppliedFilters appliedFilters={appliedFilters} />;
}

export function AppliedFilters({ appliedFilters }: { appliedFilters: AppliedFilter[] }) {
  return (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1.5">
      <span className="shrink-0 text-xs font-semibold text-pagsubay-slate-700">
        Applied filters:
      </span>
      {appliedFilters.length === 0 ? (
        <span className="text-sm text-pagsubay-slate-600">None</span>
      ) : (
        <ul className="flex flex-wrap items-center gap-1.5">
          {appliedFilters.map((filter) => (
            <li key={filter.label}>
              <button
                type="button"
                onClick={filter.onRemove}
                aria-label={`Remove ${filter.label}`}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-pagsubay-sky-200 bg-pagsubay-sky-50 pl-2 pr-1.5 text-xs font-medium text-pagsubay-sky-800 transition-colors duration-150 hover:border-pagsubay-sky-400 hover:bg-pagsubay-sky-100 active:bg-pagsubay-sky-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 motion-reduce:transition-none"
              >
                <span className="max-w-52 truncate" title={filter.label}>{filter.label}</span>
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
