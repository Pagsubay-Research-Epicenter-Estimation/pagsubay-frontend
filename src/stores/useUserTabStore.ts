import { create } from "zustand";

interface UserTabState {
    isEditing: boolean;
    setIsEditing: (isEditing: boolean) => void;
    toggleEditing: () => void;
}

export const useUserTabStore = create<UserTabState>((set) => ({
    // Default mode is read-only
    isEditing: false,
    setIsEditing: (mode) => set({ isEditing: mode }),
    toggleEditing: () => set((state) => ({ isEditing: !state.isEditing })),
}));