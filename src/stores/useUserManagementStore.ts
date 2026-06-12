// src/stores/useUserManagementStore.ts
import { create } from "zustand";
import type {
  ManagedUser,
  AccountStatus,
  ManagedUserRole,
} from "@/lib/hooks/useUser";

type PendingChanges = {
  role: ManagedUserRole;
  status: AccountStatus;
};

type UserManagementStore = {
  selectedUser: ManagedUser | null;
  pendingChanges: PendingChanges | null;
  previousStatus: AccountStatus | null;
  previousRole: ManagedUserRole | null;

  openConfirmation: (user: ManagedUser, changes: PendingChanges) => void;
  reset: () => void;
};

export const useUserManagementStore = create<UserManagementStore>((set) => ({
  selectedUser: null,
  pendingChanges: null,
  previousStatus: null,
  previousRole: null,

  openConfirmation: (user, changes) =>
    set({
      selectedUser: user,
      pendingChanges: changes,
      previousStatus: user.status as AccountStatus,
      previousRole: user.role as ManagedUserRole,
    }),

  reset: () =>
    set({
      selectedUser: null,
      pendingChanges: null,
      previousStatus: null,
      previousRole: null,
    }),
}));
