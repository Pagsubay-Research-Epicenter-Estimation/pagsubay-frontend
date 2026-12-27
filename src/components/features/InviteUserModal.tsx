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
import { FieldError, FormAlert, errorIdFor } from "@/components/shared/formControls";
import { emailChecker } from "@/lib/zod/emailChecker";
import { cn } from "@/lib/utils";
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

type InviteErrors = { email?: string; role?: string };

const invalidBorder = "aria-invalid:border-pagsubay-red-600 aria-invalid:focus-visible:ring-pagsubay-red-600/20";

/** The problems with the dialog's fields, empty when it can be sent. */
function validate(email: string, role: Role | ""): InviteErrors {
  const errors: InviteErrors = {};
  if (!email) errors.email = "Email is required";
  else if (!emailChecker.safeParse(email).success) errors.email = "Enter a valid email address";
  if (!role) errors.role = "Select a role";
  return errors;
}

const ROLES: { label: string; value: Role }[] = [
  { label: "User", value: "USER" },
  { label: "Admin", value: "ADMIN" },
];

export default function InviteUserModal({ onClose }: InviteUserModalProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const { mutateAsync: requestSignUp, isPending: isLoading } = useRequestSignUp();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [errors, setErrors] = useState<InviteErrors>({});
  // A refused invitation, shown in the dialog so it can be sent again.
  const [sendError, setSendError] = useState<string | null>(null);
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

  // isPending lands a render late: this stops a quick double press sending twice.
  const sendingRef = useRef(false);

  const handleSend = async () => {
    if (isLoading || sendingRef.current) return;
    const invitedEmail = email.trim();
    const nextErrors = validate(invitedEmail, role);
    setErrors(nextErrors);
    setSendError(null);
    if (nextErrors.email || nextErrors.role || !role) {
      document.getElementById(nextErrors.email ? emailId : roleId)?.focus();
      return;
    }
    sendingRef.current = true;
    try {
      await requestSignUp({ email: invitedEmail, role });
      if (isOpenRef.current) setShowConfirmation(true); // show success modal
      else toast.success(`Invitation sent to ${invitedEmail}.`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Couldn't send the invitation. Please try again.";
      // Closed while sending, the dialog can only report it with a toast.
      if (isOpenRef.current) setSendError(message);
      else toast.error(message);
    } finally {
      sendingRef.current = false;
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
            disabled={isLoading}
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
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors({ ...errors, email: undefined });
            }}
            disabled={isLoading}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? errorIdFor(emailId) : undefined}
            className={cn(textInput, invalidBorder)}
          />
          {errors.email ? <FieldError id={errorIdFor(emailId)}>{errors.email}</FieldError> : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={roleId} className={fieldLabel}>
            Role
          </label>
          <Select
            value={role}
            onValueChange={(value) => {
              setRole(value as Role);
              if (errors.role) setErrors({ ...errors, role: undefined });
            }}
            disabled={isLoading}
          >
            <SelectTrigger
              id={roleId}
              aria-invalid={errors.role ? true : undefined}
              aria-describedby={errors.role ? errorIdFor(roleId) : undefined}
              className={cn(selectTrigger, invalidBorder)}
            >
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
          {errors.role ? <FieldError id={errorIdFor(roleId)}>{errors.role}</FieldError> : null}
        </div>

        <p id={noteId} className="text-xs leading-relaxed text-pagsubay-slate-600">
          This action cannot be undone. This will send an auto-generated email
          to this address inviting them to use the system, along with a magic
          link which allows them to register and apply as a user for this
          system.
        </p>

        {sendError ? <FormAlert>{sendError}</FormAlert> : null}
      </form>
    </ManagementDialog>
  );
}
