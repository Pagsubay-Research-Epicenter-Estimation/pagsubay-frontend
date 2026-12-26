import { create } from "zustand";

/**
 * The sidebar as a drawer, below 1024px: the top bar's Menu button opens it.
 * From 1024px the sidebar is always shown and this is ignored.
 */
type SideBarState = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
};

export const useSideBarStore = create<SideBarState>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
}));
