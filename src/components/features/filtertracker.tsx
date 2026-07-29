"use client";

import { useUserFilterStore } from "@/stores/useFilterStore";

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

  const appliedFilters: { label: string; onRemove: () => void }[] = [];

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

  return (
    <div className="flex w-full items-center gap-2 rounded-2xl border border-white/30 bg-white px-4 py-3">
      <span className="shrink-0 text-sm font-semibold text-slate-700">
        Applied Filters:
      </span>
      <div className="flex flex-wrap items-center gap-2 overflow-x-auto">
        {appliedFilters.length === 0 ? (
          <span className="text-sm text-slate-400">None</span>
        ) : (
          appliedFilters.map((filter) => (
            <button
              key={filter.label}
              type="button"
              onClick={filter.onRemove}
              className="inline-flex items-center gap-1 rounded-full bg-pagsubay-sky-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-pagsubay-sky-700"
            >
              {filter.label}
              <span aria-hidden="true">&times;</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
