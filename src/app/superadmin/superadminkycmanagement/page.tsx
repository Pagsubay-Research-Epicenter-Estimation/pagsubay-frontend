"use client";

import React from "react";
import PageHeader from "@/components/shared/pageHeader";
import { HiOutlineUserAdd } from "react-icons/hi";

export default function SuperadminKycManagementPage() {
  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        title="KYC Management"
        description="Manage KYC submissions"
        icon={HiOutlineUserAdd}
      />
    </div>
  );
}
