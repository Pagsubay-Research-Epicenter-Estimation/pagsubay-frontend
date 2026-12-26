"use client"

import React, { useId, useRef, useState } from "react"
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
  /** The number input's id, for a label drawn outside (with label=""). */
  inputId?: string
  /** Drawn inside the field, before the number: an icon, say. */
  leading?: React.ReactNode
  /** Classes for the hint shown under an invalid radius. */
  hintClassName?: string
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
  inputId,
  leading,
  hintClassName,
}: RadiusDropdownProps) {
  const ownId = useId()
  const id = inputId ?? ownId
  const hintId = `${id}-hint`
  const [inputValue, setInputValue] = useState<string>(String(defaultValue))
  const [unit, setUnit] = useState<RadiusUnit>(defaultUnit)
  const lastValidValue = useRef(defaultValue)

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
    commitRadius(getParsedValue(inputValue) ?? lastValidValue.current, unit)
  }

  const commitRadius = (value: number, nextUnit: RadiusUnit) => {
    lastValidValue.current = value
    setInputValue(String(value))
    onRadiusChange?.(value, nextUnit)
  }

  const handleUnitChange = (newUnit: RadiusUnit) => {
    setUnit(newUnit)
    commitRadius(getParsedValue(inputValue) ?? lastValidValue.current, newUnit)
  }

  const handleStep = (direction: "up" | "down") => {
    const current = getParsedValue(inputValue) ?? lastValidValue.current
    let next = direction === "up" ? current + step : current - step
    next = Math.max(min, next)
    next = Math.min(max, next)
    // Keep decimal formatting consistent
    commitRadius(Number(next.toFixed(10)), unit)
  }

  const isValid = getParsedValue(inputValue) !== null

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-pagsubay-slate-700">
          {label}
        </label>
      )}

      <div
        className={cn(
          "flex h-10 items-center rounded-md border bg-white transition-colors duration-150 focus-within:ring-2",
          isValid
            ? "border-pagsubay-slate-300 focus-within:border-pagsubay-sky-600 focus-within:ring-pagsubay-sky-600/20"
            : "border-pagsubay-red-600 focus-within:ring-pagsubay-red-600/20",
          controlClassName,
        )}
      >
        {leading}

        {/* Number Input */}
        <input
          type="text"
          inputMode="decimal"
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur()
            // As in a number field: the arrow keys step the radius.
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault()
              handleStep(event.key === "ArrowUp" ? "up" : "down")
            }
          }}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent px-3 text-sm font-medium tabular-nums text-pagsubay-slate-900 placeholder:text-pagsubay-slate-500 outline-none",
            inputClassName,
          )}
          placeholder="Enter radius"
          id={id}
          aria-label={label ? undefined : "Radius"}
          aria-invalid={!isValid}
          aria-describedby={!isValid && inputValue !== "" ? hintId : undefined}
        />

        <span aria-hidden="true" className="h-5 w-px shrink-0 bg-pagsubay-slate-200" />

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
            className="flex items-center justify-center px-1.5 pt-1.5 pb-0.5 text-pagsubay-slate-500 hover:text-pagsubay-slate-800 hover:bg-pagsubay-slate-50 active:bg-pagsubay-slate-100 rounded-tr-md transition-colors"
            aria-label="Increase radius"
            tabIndex={-1}
          >
            <ChevronUp className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleStep("down")}
            className="flex items-center justify-center px-1.5 pb-1.5 pt-0.5 text-pagsubay-slate-500 hover:text-pagsubay-slate-800 hover:bg-pagsubay-slate-50 active:bg-pagsubay-slate-100 rounded-br-md transition-colors"
            aria-label="Decrease radius"
            tabIndex={-1}
          >
            <ChevronDown className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Validation hint */}
      {!isValid && inputValue !== "" && (
        <p id={hintId} className={cn("text-xs text-pagsubay-red-600", hintClassName)}>
          {max < 999999
            ? `Enter a number from ${min} to ${max}.`
            : "Enter a positive number."}
        </p>
      )}
    </div>
  )
}
