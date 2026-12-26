"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  ManagementDialog,
  Spinner,
  fieldLabel,
  primaryButton,
  secondaryButton,
  selectTrigger,
  textInput,
} from "@/components/features/managementUi";
import { useRequestSignUp } from "@/lib/mutations/auth-mutations";
import InviteUserConfirmationModal from "./InviteUserConfirmationModal";

type InviteUserModalProps = {
  onClose: () => void;
};

type Role = "USER" | "ADMIN";

const ROLES: { label: string; value: Role }[] = [
  { label: "User", value: "USER" },
  { label: "Admin", value: "ADMIN" },
];

export default function InviteUserModal({ onClose }: InviteUserModalProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const { mutateAsync: requestSignUp, isPending: isLoading } = useRequestSignUp();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const emailId = useId();
  const roleId = useId();
  const noteId = useId();
  const formId = useId();

  // Closed while sending, the dialog reports the result with a toast.
  const isOpenRef = useRef(true);
  useEffect(() => {
    isOpenRef.current = true;
    return () => {
      isOpenRef.current = false;
    };
  }, []);

  const isValid = email.trim() !== "" && role !== "";

  const handleSend = async () => {
    if (!isValid || isLoading) return;
    const invitedEmail = email.trim();
    try {
      await requestSignUp({ email: invitedEmail, role });
      if (isOpenRef.current) setShowConfirmation(true); // show success modal
      else toast.success(`Invitation sent to ${invitedEmail}.`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to send invite.";
      toast.error(message);
    }
  };

  // Show confirmation modal after success
  if (showConfirmation) {
    return (
      <InviteUserConfirmationModal
        invitedEmail={email.trim()} // pass the invited email
        onContinue={onClose}
      />
    );
  }

  return (
    <ManagementDialog
      title="Invite new user"
      description="Send an invitation to register for Pagsubay."
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={isLoading} className={secondaryButton}>
            Cancel
          </button>
          <button
            type="submit"
            form={formId}
            aria-describedby={noteId}
            disabled={!isValid || isLoading}
            className={primaryButton}
          >
            {isLoading ? <Spinner /> : null}
            {isLoading ? "Sending…" : "Send invitation"}
          </button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void handleSend();
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor={emailId} className={fieldLabel}>
            Email address
          </label>
          <input
            id={emailId}
            type="email"
            inputMode="email"
            autoComplete="off"
            spellCheck={false}
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            className={textInput}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={roleId} className={fieldLabel}>
            Role
          </label>
          <Select
            value={role}
            onValueChange={(value) => setRole(value as Role)}
            disabled={isLoading}
          >
            <SelectTrigger id={roleId} className={selectTrigger}>
              <SelectValue placeholder="Select a role" />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <p id={noteId} className="text-xs leading-relaxed text-pagsubay-slate-600">
          This action cannot be undone. This will send an auto-generated email
          to this address inviting them to use the system, along with a magic
          link which allows them to register and apply as a user for this
          system.
        </p>
      </form>
    </ManagementDialog>
  );
}
