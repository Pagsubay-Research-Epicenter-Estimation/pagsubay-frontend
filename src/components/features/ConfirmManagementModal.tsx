// src/components/features/ConfirmManagementModal.tsx
"use client";

import { useUpdateManagedUser } from "@/lib/mutations/user-mutations";
import type { AccountStatus, ManagedUserRole } from "@/lib/types/user";
import { useUserManagementStore } from "@/stores/useUserManagementStore";

// SAMPLE USAGE (non-suspension changes):
// <ConfirmManagementModal onClose={() => setShowConfirm(false)} />

type ConfirmManagementModalProps = {
  onClose: () => void;
  onConfirmed?: () => void;
};

export default function ConfirmManagementModal({
  onClose,
  onConfirmed,
}: ConfirmManagementModalProps) {
  const { selectedUser, pendingChanges, previousStatus, previousRole, reset } =
    useUserManagementStore();

  const { mutate: updateUser, isPending } = useUpdateManagedUser();

  if (!selectedUser || !pendingChanges) return null;

  const fullName = `${selectedUser.firstName} ${selectedUser.lastName}`;
  const roleChanged = previousRole !== pendingChanges.role;
  const statusChanged = previousStatus !== pendingChanges.status;

  const handleConfirm = () => {
    updateUser(
      {
        userId: selectedUser.id,
        role: pendingChanges.role as ManagedUserRole,
        status: pendingChanges.status as AccountStatus,
      },
      {
        onSuccess: () => {
          reset();
          onClose();
          onConfirmed?.();
        },
      }
    );
  };

  const handleCancel = () => {
    reset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-sm rounded-xl border border-pagsubay-slate-200 bg-white p-8 shadow-lg font-pagsubay">
        {/* Title */}
        <h2 className="mb-3 text-base font-bold text-pagsubay-slate-800">
          Confirm Account Changes
        </h2>

        {/* Description */}
        <p className="mb-4 text-sm text-pagsubay-slate-500">
          You are about to change the following for{" "}
          <span className="font-semibold text-pagsubay-slate-700">
            {fullName}
          </span>
          :
        </p>

        {/* Change rows */}
        <div className="space-y-2">
          {roleChanged && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-pagsubay-slate-500">{previousRole}</span>
              <span className="text-pagsubay-slate-400">→</span>
              <span className="font-medium text-pagsubay-slate-800">
                {pendingChanges.role}
              </span>
            </div>
          )}
          {statusChanged && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-pagsubay-slate-500">{previousStatus}</span>
              <span className="text-pagsubay-slate-400">→</span>
              <span className="font-medium text-pagsubay-slate-800">
                {pendingChanges.status}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-8 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isPending}
            className="rounded-md bg-pagsubay-slate-200 px-5 py-2 text-sm font-medium text-pagsubay-slate-800 transition-colors hover:bg-pagsubay-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isPending}
            className="rounded-md bg-pagsubay-sky-800 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Saving..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
