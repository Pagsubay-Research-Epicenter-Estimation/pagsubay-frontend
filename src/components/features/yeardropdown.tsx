"use client"

import React, { useId, useState } from "react"
import { Calendar } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { primaryButtonClassName } from "@/components/shared/formControls"

interface YearDropdownProps {
  onYearChange?: (value: string) => void
  minYear?: number
  maxYear?: number
  defaultValue?: string
  label?: string
}

export function YearDropdown({
  onYearChange,
  minYear = 1900,
  maxYear = 2025,
  defaultValue = "",
  label = "Year Range",
}: YearDropdownProps) {
  const [mode, setMode] = useState<"single" | "range">("range")
  const [startYear, setStartYear] = useState<string>(defaultValue)
  const [endYear, setEndYear] = useState<string>("")
  const [isOpen, setIsOpen] = useState(false)
  const labelId = useId()
  const valueId = useId()

  // Generate array of years
  const years = Array.from(
    { length: maxYear - minYear + 1 },
    (_, i) => minYear + i
  ).map(String)

  // Filter end years: only show years > start year (strictly greater than)
  const endYears = startYear
    ? years.filter((year) => parseInt(year) > parseInt(startYear))
    : years

  // Filter start years: only show years < end year (strictly less than)
  const startYears = endYear
    ? years.filter((year) => parseInt(year) < parseInt(endYear))
    : years

  // Reset end year if it becomes invalid when start year changes
  React.useEffect(() => {
    if (startYear && endYear && parseInt(endYear) < parseInt(startYear)) {
      setEndYear("")
    }
  }, [startYear, endYear])

  // Reset start year if it becomes invalid when end year changes
  React.useEffect(() => {
    if (startYear && endYear && parseInt(startYear) > parseInt(endYear)) {
      setStartYear("")
    }
  }, [startYear, endYear])

  // Format display value
  const displayValue =
    mode === "single"
      ? startYear
        ? `${startYear}`
        : ""
      : startYear && endYear
        ? `${startYear}-${endYear}`
        : ""

  // Handle year selection
  const handleYearSelect = () => {
    if (mode === "single" && startYear) {
      onYearChange?.(startYear)
      setIsOpen(false)
    } else if (mode === "range" && startYear && endYear) {
      const start = parseInt(startYear)
      const end = parseInt(endYear)

      if (start > end) {
        // Swap if start is greater than end
        const temp = startYear
        setStartYear(endYear)
        setEndYear(temp)
        onYearChange?.(`${endYear}-${temp}`)
      } else {
        onYearChange?.(`${startYear}-${endYear}`)
      }
      setIsOpen(false)
    }
  }

  // Handle mode change
  const handleModeChange = (newMode: "single" | "range") => {
    setMode(newMode)
    setStartYear("")
    setEndYear("")
  }

  const modeButton = (active: boolean) =>
    cn(
      "h-9 flex-1 rounded-md border text-xs font-semibold transition-[color,background-color,border-color,scale] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600",
      active
        ? "border-pagsubay-sky-700 bg-pagsubay-sky-700 text-white"
        : "border-pagsubay-slate-300 bg-white text-pagsubay-slate-700 hover:bg-pagsubay-slate-50",
    )
  const yearTrigger =
    "h-10! w-full border-pagsubay-slate-300 bg-white text-sm text-pagsubay-slate-900 data-[placeholder]:text-pagsubay-slate-500"

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <span id={labelId} className="text-sm font-medium text-pagsubay-slate-700">
          {label}
        </span>
      )}

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-labelledby={label ? `${labelId} ${valueId}` : valueId}
            className="flex h-10 w-full items-center justify-between gap-2 rounded-md border border-pagsubay-slate-300 bg-white px-3 text-left text-sm transition-colors duration-150 hover:bg-pagsubay-slate-50 focus-visible:border-pagsubay-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pagsubay-sky-600/20 aria-expanded:border-pagsubay-sky-600"
          >
            <span
              id={valueId}
              className={displayValue ? "text-pagsubay-slate-900" : "text-pagsubay-slate-500"}
            >
              {displayValue || "Select year"}
            </span>
            <Calendar className="size-4 shrink-0 text-pagsubay-slate-500" aria-hidden="true" />
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-72 p-4" align="end" side="bottom" sideOffset={8}>
          <div className="flex flex-col gap-4">
            <div className="flex gap-2" role="group" aria-label="Year or range">
              <button
                type="button"
                aria-pressed={mode === "single"}
                onClick={() => handleModeChange("single")}
                className={modeButton(mode === "single")}
              >
                Single year
              </button>
              <button
                type="button"
                aria-pressed={mode === "range"}
                onClick={() => handleModeChange("range")}
                className={modeButton(mode === "range")}
              >
                Year range
              </button>
            </div>

            {mode === "single" && (
              <div className="flex flex-col gap-1.5">
                <span id={`${labelId}-single`} className="text-xs font-semibold text-pagsubay-slate-700">
                  Year
                </span>
                <Select value={startYear} onValueChange={setStartYear}>
                  <SelectTrigger aria-labelledby={`${labelId}-single`} className={yearTrigger}>
                    <SelectValue placeholder="Choose a year" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64!" position="popper">
                    {years.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {mode === "range" && (
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <span id={`${labelId}-from`} className="text-xs font-semibold text-pagsubay-slate-700">
                    From
                  </span>
                  <Select value={startYear} onValueChange={setStartYear}>
                    <SelectTrigger aria-labelledby={`${labelId}-from`} className={yearTrigger}>
                      <SelectValue placeholder="Start" />
                    </SelectTrigger>
                    <SelectContent className="max-h-64!" position="popper">
                      {startYears.map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span id={`${labelId}-to`} className="text-xs font-semibold text-pagsubay-slate-700">
                    To
                  </span>
                  <Select value={endYear} onValueChange={setEndYear}>
                    <SelectTrigger aria-labelledby={`${labelId}-to`} className={yearTrigger}>
                      <SelectValue placeholder="End" />
                    </SelectTrigger>
                    <SelectContent className="max-h-64!" position="popper">
                      {endYears.map((year) => (
                        <SelectItem key={year} value={year}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleYearSelect}
              disabled={mode === "single" ? !startYear : !startYear || !endYear}
              className={cn(primaryButtonClassName, "w-full")}
            >
              Apply
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
