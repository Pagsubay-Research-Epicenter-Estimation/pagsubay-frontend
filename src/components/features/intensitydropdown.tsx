"use client";

import { useId } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PeisChip } from "@/components/features/quakeList";

type IntensityDropdownProps = {
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** PEIS levels offered, as numbers (shown as I to X). */
  options?: number[];
  placeholder?: string;
  label?: string;
};

/** A PEIS intensity picker: levels shown as I to X, values passed as numbers. */
export default function IntensityDropdown({
  defaultValue,
  onChange,
  options = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  placeholder = "Select intensity",
  label = "Intensity Level",
}: IntensityDropdownProps) {
  const labelId = useId();
  return (
    <div className="flex w-full flex-col gap-1.5">
      <span id={labelId} className="text-sm font-medium text-pagsubay-slate-700">
        {label}
      </span>
      <Select
        defaultValue={defaultValue === undefined ? undefined : String(defaultValue)}
        onValueChange={(value) => onChange?.(Number(value))}
      >
        <SelectTrigger
          aria-labelledby={labelId}
          className="h-10! w-full border-pagsubay-slate-300 bg-white text-sm text-pagsubay-slate-900 data-[placeholder]:text-pagsubay-slate-500"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="max-h-64!" position="popper">
          {options.map((option) => (
            <SelectItem key={option} value={String(option)}>
              <PeisChip value={option} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
