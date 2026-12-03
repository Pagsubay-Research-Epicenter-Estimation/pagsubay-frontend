"use client";

import React from "react";
import PageHeader from "@/components/shared/pageHeader";
import { IoIosCheckmarkCircle } from "react-icons/io";

export default function SuperadminSubmissionApprovalPage() {
  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        title="Submission Approval"
        description="View pending intensity report submissions"
        icon={IoIosCheckmarkCircle}
      />
    </div>
  );
}
