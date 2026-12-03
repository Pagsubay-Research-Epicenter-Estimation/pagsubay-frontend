// src/components/feature/manageusermodal.tsx
"use client";

import { useEffect, useState } from "react";
import { useManagedUser } from "@/lib/queries/user-queries";
import { useUpdateManagedUser } from "@/lib/mutations/user-mutations";
import type { AccountStatus, ManagedUserRole } from "@/lib/types/user";

// SAMPLE USAGE:
// <ManageUserModal userId="user-1" onClose={() => setManageUserId(null)} />

type ManageUserModalProps = {
  userId: string;
  onClose: () => void;
};

function toAccountStatus(status: string): AccountStatus {
  return status === "Suspended" ? "Suspended" : "Active";
}

function RadioOption<T extends string>({
  name,
  value,
  label,
  checked,
  onChange,
}: {
  name: string;
  value: T;
  label: string;
  checked: boolean;
  onChange: (value: T) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="h-4 w-4 accent-pagsubay-sky-600"
      />
      <span
        className={
          checked
            ? "text-sm font-medium text-pagsubay-slate-800"
            : "text-sm text-pagsubay-slate-400"
        }
      >
        {label}
      </span>
    </label>
  );
}

export default function ManageUserModal({
  userId,
  onClose,
}: ManageUserModalProps) {
  const { data: user, isLoading, isError } = useManagedUser(userId);
  const { mutate: saveChanges, isPending } = useUpdateManagedUser();

  const [role, setRole] = useState<ManagedUserRole>("User");
  const [accountStatus, setAccountStatus] = useState<AccountStatus>("Active");

  useEffect(() => {
    if (!user) return;
    setRole(user.role);
    setAccountStatus(toAccountStatus(user.status));
  }, [user]);

  const handleSave = () => {
    saveChanges(
      { userId, role, status: accountStatus },
      { onSuccess: () => onClose() }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md rounded-xl border border-pagsubay-slate-200 bg-white p-8 shadow-lg font-pagsubay">
        {isLoading ? (
          <p className="text-sm text-pagsubay-slate-500">Loading user...</p>
        ) : isError || !user ? (
          <p className="text-sm text-pagsubay-red-600">
            Unable to load user details.
          </p>
        ) : (
          <>
            <h2 className="text-base font-bold text-pagsubay-slate-800">
              {user.firstName} {user.lastName}
            </h2>

            <hr className="my-6 border-pagsubay-slate-200" />

            <div className="space-y-6">
              <div>
                <p className="mb-3 text-sm text-pagsubay-slate-500">User</p>
                <div className="flex items-center gap-8">
                  <RadioOption
                    name="user-role"
                    value="Admin"
                    label="Admin"
                    checked={role === "Admin"}
                    onChange={setRole}
                  />
                  <RadioOption
                    name="user-role"
                    value="User"
                    label="User"
                    checked={role === "User"}
                    onChange={setRole}
                  />
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm text-pagsubay-slate-500">
                  Account Status
                </p>
                <div className="flex items-center gap-8">
                  <RadioOption
                    name="account-status"
                    value="Active"
                    label="Active"
                    checked={accountStatus === "Active"}
                    onChange={setAccountStatus}
                  />
                  <RadioOption
                    name="account-status"
                    value="Suspended"
                    label="Suspended"
                    checked={accountStatus === "Suspended"}
                    onChange={setAccountStatus}
                  />
                </div>
              </div>
            </div>

            <div className="mt-10 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="rounded-md bg-pagsubay-slate-200 px-5 py-2 text-sm font-medium text-pagsubay-slate-800 transition-colors hover:bg-pagsubay-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isPending}
                className="rounded-md bg-pagsubay-sky-800 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
