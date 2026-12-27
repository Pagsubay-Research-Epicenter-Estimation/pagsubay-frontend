import { CheckGroup, SortField, type SortOrder } from "./filter";
import type { AppliedFilter } from "./filtertracker";
import type { KycApplicant } from "@/lib/types/kyc";

export type KycFilters = {
  lastName: SortOrder | null;
  firstName: SortOrder | null;
  jobTitle: string[];
  organization: string[];
};

export const emptyKycFilters: KycFilters = {
  firstName: null, lastName: null, jobTitle: [], organization: [],
};

export function filterApplications(rows: KycApplicant[], search: string, filters: KycFilters) {
  const query = search.trim().toLowerCase();
  const result = rows.filter(({ firstName, lastName, email, jobTitle, organization }) => {
    if (filters.jobTitle.length && !filters.jobTitle.includes(jobTitle ?? "")) return false;
    if (filters.organization.length && !filters.organization.includes(organization ?? "")) return false;
    return !query || [`${firstName} ${lastName}`, email, jobTitle, organization]
      .some((value) => value?.toLowerCase().includes(query));
  });

  if (filters.lastName || filters.firstName) {
    result.sort((a, b) => {
      for (const key of ["lastName", "firstName"] as const) {
        const order = filters[key];
        if (!order) continue;
        const diff = a[key].localeCompare(b[key]);
        if (diff) return order === "Ascending" ? diff : -diff;
      }
      return 0;
    });
  }
  return result;
}

/** Build the popover and its removable chips from the same KYC-only state. */
export function kycFilterControls(
  rows: KycApplicant[],
  filters: KycFilters,
  onChange: (filters: KycFilters) => void,
) {
  const applied: AppliedFilter[] = [];
  const sorts = (["lastName", "firstName"] as const).map((key) => {
    const label = key === "lastName" ? "Last name" : "First name";
    const reset = () => onChange({ ...filters, [key]: null });
    if (filters[key]) applied.push({ label: `${label}: ${filters[key]}`, onRemove: reset });
    return (
      <SortField
        key={key}
        label={`Sort by ${label.toLowerCase()}`}
        value={filters[key]}
        onChange={(value) => onChange({ ...filters, [key]: value })}
        onReset={reset}
      />
    );
  });

  const groups = (["jobTitle", "organization"] as const).map((key) => {
    const label = key === "jobTitle" ? "Job title" : "Organization";
    const selected = filters[key];
    const options = Array.from(new Set(rows.map((row) => row[key]).filter((v): v is string => !!v)))
      .sort((a, b) => a.localeCompare(b));
    const toggle = (value: string) => onChange({
      ...filters,
      [key]: selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value],
    });
    for (const value of selected) {
      applied.push({ label: `${label}: ${value}`, onRemove: () => toggle(value) });
    }
    if (!options.length && !selected.length) return null;
    return (
      <CheckGroup
        key={key}
        label={label}
        options={options}
        selected={selected}
        onToggle={toggle}
        onReset={() => onChange({ ...filters, [key]: [] })}
      />
    );
  });

  return { applied, panel: <>{sorts}{groups}</> };
}
