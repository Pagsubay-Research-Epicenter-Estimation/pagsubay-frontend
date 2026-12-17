"use client"

import React, { useState, useRef } from "react"
import { ChevronUp, ChevronDown } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { RadiusUnit } from "@/lib/types/historical-catalog"

interface UnitOption {
  value: RadiusUnit
  label: string
}

const UNIT_OPTIONS: UnitOption[] = [
  { value: "km",     label: "km"     },
  { value: "mi",     label: "mi"     },
  { value: "m",      label: "m"      },
  { value: "ft",     label: "ft"     },
  { value: "yd",     label: "yd"     },
  { value: "nmi",    label: "nmi"    },
  { value: "cm",     label: "cm"     },
  { value: "mm",     label: "mm"     },
  { value: "in",     label: "in"     },
  { value: "league", label: "league" },
]

interface RadiusDropdownProps {
  onRadiusChange?: (value: number, unit: RadiusUnit) => void
  defaultValue?: number
  defaultUnit?: RadiusUnit
  label?: string
  min?: number
  max?: number
  step?: number
  className?: string
  controlClassName?: string
  inputClassName?: string
  /** Classes for the up/down arrow column, e.g. border-l-0 to drop its divider line. */
  stepperClassName?: string
}

export function RadiusDropdown({
  onRadiusChange,
  defaultValue = 15,
  defaultUnit = "km",
  label = "Radius",
  min = 0,
  max = 999999,
  step = 1,
  className,
  controlClassName,
  inputClassName,
  stepperClassName,
}: RadiusDropdownProps) {
  const [inputValue, setInputValue] = useState<string>(String(defaultValue))
  const [unit, setUnit] = useState<RadiusUnit>(defaultUnit)
  const inputRef = useRef<HTMLInputElement>(null)

  // Parse the current number, returns null if invalid
  const getParsedValue = (raw: string): number | null => {
    const parsed = parseFloat(raw)
    if (isNaN(parsed) || parsed < min) return null
    if (parsed > max) return null
    return parsed
  }

  // Sanitize: only allow positive numbers and decimals
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    // Allow digits, one decimal point, no negatives
    if (/^(\d+\.?\d*)?$/.test(raw)) {
      setInputValue(raw)
    }
  }

  const handleInputBlur = () => {
    const parsed = getParsedValue(inputValue)
    if (parsed === null) {
      // Reset to last valid or default
      setInputValue(String(defaultValue))
      return
    }
    const formatted = Number.isInteger(parsed) ? String(parsed) : String(parsed)
    setInputValue(formatted)
    onRadiusChange?.(parsed, unit)
  }

  const handleUnitChange = (newUnit: RadiusUnit) => {
    setUnit(newUnit)
    const parsed = getParsedValue(inputValue)
    if (parsed !== null) {
      onRadiusChange?.(parsed, newUnit)
    }
  }

  const handleStep = (direction: "up" | "down") => {
    const current = getParsedValue(inputValue) ?? 0
    let next = direction === "up" ? current + step : current - step
    next = Math.max(min, next)
    next = Math.min(max, next)
    // Keep decimal formatting consistent
    const formatted = Number.isInteger(next) ? String(next) : String(parseFloat(next.toFixed(10)))
    setInputValue(formatted)
    onRadiusChange?.(next, unit)
  }

  const isValid = getParsedValue(inputValue) !== null

  return (
    <div className={cn("font-roboto flex flex-col gap-1.25", className)}>
      {label && (
        <label className="block text-sm font-medium text-pagsubay-slate-700">
          {label}
        </label>
      )}

      <div
        className={cn(
          "flex h-7.5 items-center rounded-md border bg-white shadow-xs transition-colors",
          isValid
            ? "border-pagsubay-slate-300"
            : "border-red-400",
          controlClassName,
        )}
      >
        {/* Number Input */}
        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent px-3 text-sm font-medium text-pagsubay-slate-900 placeholder:text-pagsubay-slate-400 outline-none",
            inputClassName,
          )}
          placeholder="Enter radius"
          aria-label="Radius value"
        />

        {/* Divider */}
        <span className="select-none text-pagsubay-slate-300 text-sm pr-1">|</span>

        {/* Unit Select */}
        <Select value={unit} onValueChange={(v) => handleUnitChange(v as RadiusUnit)}>
          <SelectTrigger
              className="h-full w-auto min-w-[64px] border-0 shadow-none bg-transparent px-2 text-sm text-pagsubay-slate-700 font-medium focus:ring-0 focus:ring-offset-0"
              aria-label="Select unit"
            >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" sideOffset={4}>
            {UNIT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                <span className="font-medium">{opt.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Stepper Arrows */}
        <div className={cn("flex flex-col border-l border-pagsubay-slate-200", stepperClassName)}>
          <button
            type="button"
            onClick={() => handleStep("up")}
            className="flex items-center justify-center px-1.5 pt-1.5 pb-0.5 text-pagsubay-slate-400 hover:text-pagsubay-slate-700 hover:bg-pagsubay-slate-50 rounded-tr-md transition-colors"
            aria-label="Increase radius"
            tabIndex={-1}
          >
            <ChevronUp className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleStep("down")}
            className="flex items-center justify-center px-1.5 pb-1.5 pt-0.5 text-pagsubay-slate-400 hover:text-pagsubay-slate-700 hover:bg-pagsubay-slate-50 rounded-br-md transition-colors"
            aria-label="Decrease radius"
            tabIndex={-1}
          >
            <ChevronDown className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Validation hint */}
      {!isValid && inputValue !== "" && (
        <p className="mt-1 text-xs text-red-500">
          Please enter a valid positive number.
        </p>
      )}
    </div>
  )
}
