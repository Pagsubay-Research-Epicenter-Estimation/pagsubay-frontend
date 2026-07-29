"use client";

import React from "react";
import { cn } from "@/lib/utils";

type MapControlFieldProps = {
  label: string;
  children: React.ReactNode;
  className?: string;
};

export function MapControlFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "h-10 rounded-md bg-white shadow-lg ring-1 ring-pagsubay-slate-200",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function MapControlField({
  label,
  children,
  className,
}: MapControlFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="text-xs font-semibold text-pagsubay-slate-700">
        {label}
      </span>
      <MapControlFrame>{children}</MapControlFrame>
    </div>
  );
}
