"use client";

import React, { useState } from "react";
import {
  ManagementDialog,
  compactSecondaryButton,
  primaryButton,
  secondaryButton,
} from "@/components/features/managementUi";

export default function ReviewKYCDocumentBtn({
  applicantName,
}: {
  /** Names the row's applicant for screen readers: "Review Juan Dela Cruz". */
  applicantName?: string;
} = {}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className={compactSecondaryButton}
      >
        Review
        {applicantName ? <span className="sr-only"> {applicantName}</span> : null}
      </button>

      {/* Placeholder Modal */}
      {isOpen && (
        <ManagementDialog
          title="Review KYC Document"
          description="Modal placeholder for evaluating researcher registration."
          onClose={() => setIsOpen(false)}
          footer={
            <>
              <button type="button" onClick={() => setIsOpen(false)} className={secondaryButton}>
                Cancel
              </button>
              <button type="button" onClick={() => setIsOpen(false)} className={primaryButton}>
                Approve / Verify
              </button>
            </>
          }
        />
      )}
    </>
  );
}
