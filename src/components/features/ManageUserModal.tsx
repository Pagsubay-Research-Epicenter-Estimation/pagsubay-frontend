// src/components/feature/manageusermodal.tsx
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  ErrorNotice,
  LoadingLine,
  ManagementDialog,
  Spinner,
  fieldLabel,
  primaryButton,
  secondaryButton,
} from "@/components/features/managementUi";
import { useManagedUser } from "@/lib/queries/user-queries";
import { useUpdateManagedUser } from "@/lib/mutations/user-mutations";
import type { AccountStatus, ManagedUserRole } from "@/lib/types/user";

// SAMPLE USAGE:
// <ManageUserModal userId="user-1" onClose={() => setManageUserId(null)} />

type ManageUserModalProps = {
  userId: string;
  onClose: () => void;
};

const ROLE_OPTIONS: ManagedUserRole[] = ["Admin", "User"];
const STATUS_OPTIONS: AccountStatus[] = ["Active", "Suspended"];

function toAccountStatus(status: string): AccountStatus {
  return status === "Suspended" ? "Suspended" : "Active";
}

/** A labelled pair of radio options, laid out as two outlined tiles. */
function OptionGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (value: T) => void;
  disabled: boolean;
}) {
  const labelId = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} className={fieldLabel}>
        {label}
      </span>
      <RadioGroup
        aria-labelledby={labelId}
        value={value}
        onValueChange={(next) => onChange(next as T)}
        disabled={disabled}
        className="grid grid-cols-2 gap-2"
      >
        {options.map((option) => (
          <label
            key={option}
            className="flex h-10 cursor-pointer items-center gap-2.5 rounded-md border border-pagsubay-slate-300 bg-white px-3 text-sm font-medium text-pagsubay-slate-800 transition-colors duration-150 hover:bg-pagsubay-slate-50 has-[[data-state=checked]]:border-pagsubay-sky-600 has-[[data-state=checked]]:bg-pagsubay-sky-50 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 motion-reduce:transition-none"
          >
            <RadioGroupItem
              value={option}
              className="border-pagsubay-slate-500 data-[state=checked]:border-pagsubay-sky-700"
            />
            {option}
          </label>
        ))}
      </RadioGroup>
    </div>
  );
}

export default function ManageUserModal({
  userId,
  onClose,
}: ManageUserModalProps) {
  const { data: user, isLoading, isFetching, refetch } = useManagedUser(userId);
  const { mutateAsync: saveChanges, isPending } = useUpdateManagedUser();

  const [roleDraft, setRole] = useState<ManagedUserRole | null>(null);
  const [statusDraft, setAccountStatus] = useState<AccountStatus | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const role = roleDraft ?? user?.role ?? "User";
  const accountStatus = statusDraft ?? toAccountStatus(user?.status ?? "Active");

  // The dialog can be closed while a save is in flight. Its result is then
  // reported with a toast, and closing doesn't run twice.
  const isOpenRef = useRef(true);
  useEffect(() => {
    isOpenRef.current = true;
    return () => {
      isOpenRef.current = false;
    };
  }, []);

  const handleSave = async () => {
    if (!user) return;
    const name = `${user.firstName} ${user.lastName}`;
    setSaveError(null);
    try {
      await saveChanges({ userId, role, status: accountStatus });
      toast.success(`Saved changes for ${name}: ${role}, ${accountStatus}.`);
      if (isOpenRef.current) onClose();
    } catch {
      const message = `Couldn't save the changes for ${name}.`;
      if (isOpenRef.current) setSaveError(message);
      else toast.error(`${message} Try again in a moment.`);
    }
  };

  const cancelButton = (
    <button type="button" onClick={onClose} disabled={isPending} className={secondaryButton}>
      Cancel
    </button>
  );

  if (isLoading) {
    return (
      <ManagementDialog title="Manage user" onClose={onClose} footer={cancelButton}>
        <LoadingLine>Loading user details…</LoadingLine>
      </ManagementDialog>
    );
  }

  // Without details there is nothing to edit: the request failed.
  if (!user) {
    return (
      <ManagementDialog title="Manage user" onClose={onClose} footer={cancelButton}>
        <ErrorNotice
          title="Couldn't load this user's details."
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      </ManagementDialog>
    );
  }

  const details = [user.jobTitle, user.organization].filter(Boolean).join(", ");

  return (
    <ManagementDialog
      title={`Manage ${user.firstName} ${user.lastName}`}
      description={details || undefined}
      onClose={onClose}
      footer={
        <>
          {cancelButton}
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isPending}
            className={primaryButton}
          >
            {isPending ? <Spinner /> : null}
            {isPending ? "Saving…" : "Save changes"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <OptionGroup
          label="Role"
          options={ROLE_OPTIONS}
          value={role}
          onChange={setRole}
          disabled={isPending}
        />
        <OptionGroup
          label="Account status"
          options={STATUS_OPTIONS}
          value={accountStatus}
          onChange={setAccountStatus}
          disabled={isPending}
        />
        {saveError ? <ErrorNotice title={saveError}>Try again in a moment.</ErrorNotice> : null}
      </div>
    </ManagementDialog>
  );
}
