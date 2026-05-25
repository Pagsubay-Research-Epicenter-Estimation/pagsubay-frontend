"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import * as TogglePrimitive from "@radix-ui/react-toggle"

import { cn } from "@/lib/utils"

const toggleVariants = cva(
  "inline-flex items-center justify-start rounded-full text-sm font-medium disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none transition-colors",
  {
    variants: {
      variant: {
        default: "bg-slate-200",
        outline: "border border-input bg-transparent shadow-xs",
      },
      size: {
        default: "h-6 w-11 p-1",
        sm: "h-5 w-9 p-0.5",
        lg: "h-7 w-14 p-1.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }), "data-[state=on]:bg-sky-600 data-[state=on]:justify-end")}
      {...props}
    >
      <span className="block h-4 w-4 rounded-full bg-white shadow-md" />
    </TogglePrimitive.Root>
  )
}

export { Toggle, toggleVariants }
