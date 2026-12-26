"use client";

import { CircleCheck } from "lucide-react";
import { ManagementDialog, primaryButton } from "@/components/features/managementUi";

type InviteUserConfirmationModalProps = {
  invitedEmail: string;
  onContinue: () => void;
};

export default function InviteUserConfirmationModal({
  invitedEmail,
  onContinue,
}: InviteUserConfirmationModalProps) {
  return (
    <ManagementDialog
      title={
        <span className="flex items-center gap-2">
          <CircleCheck className="size-5 shrink-0 text-pagsubay-sky-700" aria-hidden="true" />
          Invitation sent
        </span>
      }
      description={
        <>
          <span className="font-semibold break-words text-pagsubay-slate-900">{invitedEmail}</span>{" "}
          has been sent an email inviting them to register for this system.
        </>
      }
      // Closing it any way counts as Continue.
      onClose={onContinue}
      className="sm:max-w-sm"
      footer={
        <button type="button" onClick={onContinue} className={primaryButton}>
          Continue
        </button>
      }
    />
  );
}
