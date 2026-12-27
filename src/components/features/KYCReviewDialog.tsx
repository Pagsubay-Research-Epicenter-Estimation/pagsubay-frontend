"use client";

import { useId, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Switch } from "radix-ui";
import { FormAlert, FormField, errorIdFor } from "@/components/shared/formControls";
import { useKycDecision } from "@/lib/mutations/kyc-mutations";
import { useKycDocuments } from "@/lib/queries/kyc-queries";
import type { KycApplicant } from "@/lib/types/kyc";
import { cn } from "@/lib/utils";
import KYCDocuments from "./KYCDocuments";
import {
  ManagementDialog,
  Spinner,
  destructiveButton,
  primaryButton,
  secondaryButton,
  textInput,
} from "./managementUi";

type Step = "review" | "note" | "approve" | "reject" | "success";
type ReviewProps = {
  applicant: KycApplicant;
  onClose: () => void;
  onReturnFocus: () => void;
};

export default function KYCReviewDialog({ applicant, onClose, onReturnFocus }: ReviewProps) {
  const { verificationId, firstName, lastName } = applicant;
  const name = `${firstName} ${lastName}`;
  const [step, setStep] = useState<Step>("review");
  const [selected, setSelected] = useState(0);
  const [reason, setReason] = useState("");
  const [resendLink, setResendLink] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const noteId = useId();
  const switchId = useId();
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const submitting = useRef(false);
  const documents = useKycDocuments(verificationId);
  const decision = useKycDecision();

  const dialog = {
    onClose: () => { if (!submitting.current) onClose(); },
    onReturnFocus,
    busy: decision.isPending,
  };

  if (step === "success") {
    return (
      <ManagementDialog
        key={step}
        {...dialog}
        title="Success"
        description={<><strong>{name}</strong> has been successfully registered as a user.</>}
        footer={<button type="button" className={primaryButton} onClick={onClose}>Continue</button>}
      />
    );
  }

  if (step === "review") {
    const unavailable = documents.isPending || documents.isFetching || documents.isError;
    return (
      <ManagementDialog
        key={step}
        {...dialog}
        title={`Review of KYC documents for ${name}`}
        className="sm:max-w-xl"
        footer={
          <>
            <button
              type="button"
              className={destructiveButton}
              disabled={unavailable}
              onClick={() => setStep("note")}
            >
              <X className="size-4" aria-hidden="true" /> Reject
            </button>
            <button
              type="button"
              className={primaryButton}
              disabled={unavailable || !documents.data?.length}
              onClick={() => setStep("approve")}
            >
              <Check className="size-4" aria-hidden="true" /> Accept
            </button>
          </>
        }
      >
        <KYCDocuments
          files={documents.data ?? []}
          loading={documents.isPending || documents.isFetching}
          error={documents.isError}
          onRefresh={() => void documents.refetch()}
          selected={selected}
          onSelect={setSelected}
        />
      </ManagementDialog>
    );
  }

  if (step === "note") {
    function reviewNote() {
      if (!reason.trim()) {
        setInvalid(true);
        noteRef.current?.focus();
        return;
      }
      setStep("reject");
    }

    return (
      <ManagementDialog
        key={step}
        {...dialog}
        title="Write a rejection note"
        description={`Explain why you are rejecting the application from ${name}.`}
        className="sm:max-w-lg"
        footer={
          <>
            <button type="button" className={secondaryButton} onClick={() => setStep("review")}>
              Cancel
            </button>
            <button type="button" className={destructiveButton} onClick={reviewNote}>
              Reject
            </button>
          </>
        }
      >
        <FormField id={noteId} label="Rejection note (required)" error={invalid ? "Enter a rejection note." : undefined}>
          <textarea
            ref={noteRef}
            id={noteId}
            value={reason}
            required
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? errorIdFor(noteId) : undefined}
            onChange={(event) => {
              setReason(event.target.value);
              if (event.target.value.trim()) setInvalid(false);
            }}
            className={cn(textInput, "h-40 min-h-28 resize-y py-2.5 aria-invalid:border-pagsubay-red-600")}
          />
        </FormField>
        <div className="mt-4 flex items-center gap-2">
          <Switch.Root
            id={switchId}
            checked={resendLink}
            onCheckedChange={setResendLink}
            className="flex h-6 w-11 shrink-0 items-center rounded-full bg-pagsubay-slate-500 p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 data-[state=checked]:bg-pagsubay-sky-700 motion-reduce:transition-none"
          >
            <Switch.Thumb className="size-5 rounded-full bg-white transition-transform duration-150 ease-out data-[state=checked]:translate-x-5 motion-reduce:transition-none" />
          </Switch.Root>
          <label htmlFor={switchId} className="text-sm font-semibold text-pagsubay-slate-800">
            Allow resubmission
          </label>
        </div>
      </ManagementDialog>
    );
  }

  const approving = step === "approve";
  const explanation = approving
    ? "This will activate the account and allow the applicant to sign in."
    : resendLink
      ? "This will save your note and request a new signup link by email. The account will stay pending."
      : "This will save your note and reject the application without sending a new signup link.";

  function confirm() {
    // React Query updates isPending on the next render. Guard same-tick clicks too.
    if (submitting.current) return;
    submitting.current = true;
    decision.mutate(
      approving
        ? { verificationId, action: "approve" }
        : { verificationId, action: "reject", reason: reason.trim(), resendLink },
      {
        onSuccess: () => {
          if (approving) setStep("success");
          else onClose();
        },
        onSettled: () => { submitting.current = false; },
      },
    );
  }

  return (
    <ManagementDialog
      key={step}
      {...dialog}
      title={`${approving ? "Accept" : "Reject"} the application from ${name}?`}
      description={`${explanation} This action cannot be undone.`}
      footer={
        <>
          <button
            type="button"
            disabled={decision.isPending}
            className={secondaryButton}
            onClick={() => {
              decision.reset();
              setStep(approving ? "review" : "note");
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={decision.isPending}
            className={approving ? primaryButton : destructiveButton}
            onClick={confirm}
          >
            {decision.isPending && <Spinner />}
            {decision.isPending ? (approving ? "Accepting…" : "Rejecting…") : (approving ? "Confirm" : "Reject")}
          </button>
        </>
      }
    >
      {!approving && (
        <div className="max-h-40 overflow-y-auto rounded-md bg-pagsubay-slate-50 p-3 text-sm text-pagsubay-slate-700">
          <p className="font-semibold">Rejection note</p>
          <p className="mt-1 whitespace-pre-wrap wrap-anywhere">{reason.trim()}</p>
        </div>
      )}
      {decision.isError && (
        <div className={approving ? undefined : "mt-3"}>
          <FormAlert>{decision.error.message || "Couldn't save the decision. Please try again."}</FormAlert>
        </div>
      )}
    </ManagementDialog>
  );
}
