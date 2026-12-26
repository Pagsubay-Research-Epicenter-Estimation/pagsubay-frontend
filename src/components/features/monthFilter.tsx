"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HISTORICAL_CATALOG_FIRST_YEAR, getCurrentCatalogMonth } from "@/lib/config/historical-catalog";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

type MonthFilterProps = {
  /** The month the map shows, "YYYY-MM". */
  value: string;
  onChange: (month: string) => void;
  disabled?: boolean;
};

/** Two dropdowns, month and year, that together pick one "YYYY-MM". */
export function MonthFilter({ value, onChange, disabled }: MonthFilterProps) {
  const lastYear = Number(getCurrentCatalogMonth().slice(0, 4));
  const years = Array.from(
    { length: lastYear - HISTORICAL_CATALOG_FIRST_YEAR + 1 },
    (_, index) => String(lastYear - index),
  );
  const [year, month] = value.split("-");

  return (
    <div className="flex h-full">
      <Select
        value={month}
        onValueChange={(nextMonth) => onChange(`${year}-${nextMonth}`)}
        disabled={disabled}
      >
        <SelectTrigger
          aria-label="Month"
          className="h-full! w-[80px] rounded-r-none border-0 shadow-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-64!" position="popper">
          {MONTH_NAMES.map((name, index) => {
            const monthValue = String(index + 1).padStart(2, "0");
            return (
              <SelectItem key={monthValue} value={monthValue}>
                {name}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      {/* A divider, not a border on the rounded trigger. */}
      <span aria-hidden="true" className="my-2 w-px shrink-0 bg-pagsubay-slate-200" />

      <Select
        value={year}
        onValueChange={(nextYear) => onChange(`${nextYear}-${month}`)}
        disabled={disabled}
      >
        <SelectTrigger
          aria-label="Year"
          className="h-full! flex-1 rounded-l-none border-0 shadow-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-64!" position="popper">
          {years.map((yearOption) => (
            <SelectItem key={yearOption} value={yearOption}>
              {yearOption}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
