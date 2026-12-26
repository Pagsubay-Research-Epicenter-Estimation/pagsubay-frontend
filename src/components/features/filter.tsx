"use client";

import { useId } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "../ui/checkbox";
import { fieldLabel, selectTrigger } from "@/components/features/managementUi";
import { useUserFilterStore } from "@/stores/useFilterStore";

type SortOrder = "Ascending" | "Descending";
type Role = "User" | "Admin";
type Status = "Active" | "Pending" | "Suspended";

const ROLES: Role[] = ["User", "Admin"];
const STATUSES: Status[] = ["Active", "Pending", "Suspended"];

/** The id of the panel's heading, which names the popover it opens in. */
export const FILTER_TITLE_ID = "user-filters-title";

/** How many sorts and filters are in use, for the Filters button. */
export function useActiveFilterCount() {
  return useUserFilterStore(
    (state) =>
      (state.lastNameSort ? 1 : 0) +
      (state.firstNameSort ? 1 : 0) +
      state.roles.length +
      state.statuses.length,
  );
}

function ResetButton({
  onClick,
  disabled,
  target,
}: {
  onClick: () => void;
  disabled: boolean;
  /** What is reset, for screen readers, such as "role filter". */
  target: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-sm text-xs font-semibold text-pagsubay-sky-700 underline-offset-2 transition-colors duration-150 hover:text-pagsubay-sky-800 hover:underline active:text-pagsubay-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 disabled:cursor-not-allowed disabled:text-pagsubay-slate-500 disabled:no-underline motion-reduce:transition-none"
    >
      Reset<span className="sr-only"> {target}</span>
    </button>
  );
}

function SortField({
  label,
  value,
  onChange,
  onReset,
}: {
  label: string;
  value: SortOrder | null;
  onChange: (value: SortOrder) => void;
  onReset: () => void;
}) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className={fieldLabel}>
          {label}
        </label>
        <ResetButton onClick={onReset} disabled={!value} target={label.toLowerCase()} />
      </div>
      <Select value={value || ""} onValueChange={(val) => onChange(val as SortOrder)}>
        <SelectTrigger id={id} className={selectTrigger}>
          <SelectValue placeholder="Not sorted" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Ascending">Ascending (A–Z)</SelectItem>
          <SelectItem value="Descending">Descending (Z–A)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

function CheckGroup<T extends string>({
  label,
  options,
  selected,
  onToggle,
  onReset,
}: {
  label: string;
  options: T[];
  selected: T[];
  onToggle: (option: T) => void;
  onReset: () => void;
}) {
  const labelId = useId();

  return (
    <div className="flex flex-col gap-1 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <span id={labelId} className={fieldLabel}>
          {label}
        </span>
        <ResetButton
          onClick={onReset}
          disabled={selected.length === 0}
          target={`${label.toLowerCase()} filter`}
        />
      </div>
      <div role="group" aria-labelledby={labelId} className="-mx-2 flex flex-wrap gap-x-1">
        {options.map((option) => (
          <label
            key={option}
            className="flex h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-pagsubay-slate-800 transition-colors duration-150 hover:bg-pagsubay-slate-50 motion-reduce:transition-none"
          >
            <Checkbox
              checked={selected.includes(option)}
              onCheckedChange={() => onToggle(option)}
              className="border-pagsubay-slate-500"
            />
            {option}
          </label>
        ))}
      </div>
    </div>
  );
}

/** User Management's sorts and filters, shown in the Filters popover. */
export default function Filter() {
  const {
    lastNameSort,
    setLastNameSort,
    firstNameSort,
    setFirstNameSort,
    roles,
    toggleRole,
    statuses,
    toggleStatus,
    resetSort,
    resetRoles,
    resetStatuses,
  } = useUserFilterStore();

  return (
    <div>
      <h2
        id={FILTER_TITLE_ID}
        className="border-b border-pagsubay-slate-200 px-4 py-3 text-sm font-semibold text-pagsubay-slate-900"
      >
        Filter and sort
      </h2>
      <div className="divide-y divide-pagsubay-slate-200">
        <SortField
          label="Sort by last name"
          value={lastNameSort}
          onChange={setLastNameSort}
          onReset={() => resetSort("last")}
        />
        <SortField
          label="Sort by first name"
          value={firstNameSort}
          onChange={setFirstNameSort}
          onReset={() => resetSort("first")}
        />
        <CheckGroup
          label="Role"
          options={ROLES}
          selected={roles}
          onToggle={toggleRole}
          onReset={resetRoles}
        />
        <CheckGroup
          label="Status"
          options={STATUSES}
          selected={statuses}
          onToggle={toggleStatus}
          onReset={resetStatuses}
        />
      </div>
    </div>
  );
}
