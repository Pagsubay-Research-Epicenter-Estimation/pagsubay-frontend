"use client"

import React, { useState } from "react"
import { Calendar } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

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

  return (
    <div className="font-pagsubay w-full flex flex-col items-stretch gap-1.25">
      {label && (
        <label className="block text-sm font-medium text-pagsubay-slate-700">
          {label}
        </label>
      )}

      <Popover open={isOpen} onOpenChange={setIsOpen}>
          <div className="flex w-full items-center gap-0 rounded-md border border-pagsubay-slate-300 bg-white shadow-xs h-7.5">
          <div className="flex-1 px-3 py-2">
            <span className={`text-sm font-medium ${displayValue ? "text-pagsubay-slate-900" : "text-pagsubay-slate-400"}`}>
              {displayValue || "Select year"}
            </span>
          </div>
          <PopoverTrigger asChild>
            <button className="flex h-full items-center justify-center px-3 py-2 text-pagsubay-slate-500 hover:text-pagsubay-slate-700 hover:bg-pagsubay-slate-50 transition-colors rounded-r-md">
              <Calendar className="size-4" />
            </button>
          </PopoverTrigger>
        </div>

        <PopoverContent className="w-72 p-4 overflow-hidden" align="end" side="bottom" sideOffset={8}>
          <div className="flex flex-col gap-4">
            {/* Mode Selection */}
            <div className="flex gap-2">
              <Button
                onClick={() => handleModeChange("single")}
                size="sm"
                variant="outline"
                className={`flex-1 text-xs ${
                  mode === "single"
                    ? "bg-pagsubay-sky-600 text-white border-pagsubay-sky-600"
                    : "border-pagsubay-slate-300 text-pagsubay-slate-700"
                }`}
              >
                Single Year
              </Button>
              <Button
                onClick={() => handleModeChange("range")}
                size="sm"
                variant="outline"
                className={`flex-1 text-xs ${
                  mode === "range"
                    ? "bg-pagsubay-sky-600 text-white border-pagsubay-sky-600"
                    : "border-pagsubay-slate-300 text-pagsubay-slate-700"
                }`}
              >
                Year Range
              </Button>
            </div>

            {/* Single Year Mode */}
            {mode === "single" && (
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-pagsubay-slate-600">
                  Select Year
                </label>
                <Select value={startYear} onValueChange={setStartYear}>
                  <SelectTrigger className="border-pagsubay-slate-300 text-pagsubay-slate-700">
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

            {/* Year Range Mode */}
            {mode === "range" && (
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-pagsubay-slate-600">
                    Start Year
                  </label>
                  <Select value={startYear} onValueChange={setStartYear}>
                    <SelectTrigger className="border-pagsubay-slate-300 text-pagsubay-slate-700">
                      <SelectValue placeholder="From" />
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

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-pagsubay-slate-600">
                    End Year
                  </label>
                  <Select value={endYear} onValueChange={setEndYear}>
                    <SelectTrigger className="border-pagsubay-slate-300 text-pagsubay-slate-700">
                      <SelectValue placeholder="To" />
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

            <Button
              onClick={handleYearSelect}
              disabled={mode === "single" ? !startYear : !startYear || !endYear}
              className="w-full bg-pagsubay-sky-600 text-white hover:bg-pagsubay-sky-700 disabled:opacity-50"
            >
              Apply
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
