"use client";

import { createContext, useContext } from "react";
import { createPortal } from "react-dom";

/**
 * Places in the shell that a page fills with its own tools, while keeping
 * their state with the page: the Historical Catalog puts its search fields
 * in the top bar, and its panel in the column at the window's right edge.
 */
export type ShellSlots = {
  header: HTMLElement | null;
  panel: HTMLElement | null;
};

export const ShellSlotsContext = createContext<ShellSlots>({ header: null, panel: null });

/** Draws its children in one of the shell's slots, once the shell has drawn it. */
export function ShellSlot({ name, children }: { name: keyof ShellSlots; children: React.ReactNode }) {
  const target = useContext(ShellSlotsContext)[name];
  return target ? createPortal(children, target) : null;
}
