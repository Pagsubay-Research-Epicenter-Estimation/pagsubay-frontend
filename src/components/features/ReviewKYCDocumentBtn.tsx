"use client";

import { compactSecondaryButton } from "@/components/features/managementUi";

export default function ReviewKYCDocumentBtn({
  applicantName,
  onReview,
}: {
  applicantName: string;
  onReview: (trigger: HTMLButtonElement) => void;
}) {
  return (
    <button
      type="button"
      data-kyc-review
      aria-haspopup="dialog"
      onClick={(event) => onReview(event.currentTarget)}
      className={compactSecondaryButton}
    >
      Review<span className="sr-only"> {applicantName}</span>
    </button>
  );
}
