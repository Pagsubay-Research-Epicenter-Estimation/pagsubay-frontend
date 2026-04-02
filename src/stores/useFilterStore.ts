import { create } from 'zustand';

type SortOrder = 'Ascending' | 'Descending' | null;
type Role = 'User' | 'Admin';
type Status = 'Active' | 'Pending' | 'Suspended';

interface UserFilterState {
  lastNameSort: SortOrder;
  firstNameSort: SortOrder;
  roles: Role[];
  statuses: Status[];

  // Actions
  setLastNameSort: (val: SortOrder) => void;
  setFirstNameSort: (val: SortOrder) => void;
  
  // Toggle logic for checkboxes
  toggleRole: (role: Role) => void;
  toggleStatus: (status: Status) => void;

  // Individual Resets (from your UI's "Reset" buttons)
  resetSort: (type: 'first' | 'last') => void;
  resetRoles: () => void;
  resetStatuses: () => void;
  
  // Global Reset
  resetAll: () => void;
}

const initialState = {
  lastNameSort: null,
  firstNameSort: null,
  roles: [],
  statuses: [],
};

export const useUserFilterStore = create<UserFilterState>((set) => ({
  ...initialState,

  setLastNameSort: (val) => set({ lastNameSort: val }),
  setFirstNameSort: (val) => set({ firstNameSort: val }),

  toggleRole: (role) => set((state) => ({
    roles: state.roles.includes(role)
      ? state.roles.filter((r) => r !== role)
      : [...state.roles, role],
  })),

  toggleStatus: (status) => set((state) => ({
    statuses: state.statuses.includes(status)
      ? state.statuses.filter((s) => s !== status)
      : [...state.statuses, status],
  })),

  resetSort: (type) => set(type === 'last' ? { lastNameSort: null } : { firstNameSort: null }),
  resetRoles: () => set({ roles: [] }),
  resetStatuses: () => set({ statuses: [] }),
  resetAll: () => set(initialState),
}));
