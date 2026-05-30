"use client";

import React from "react";
import PageHeader from "@/components/shared/pageHeader";
import { HiHome } from "react-icons/hi2";

export default function SuperadminPage() {
  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        title="Superadmin Dashboard"
        description="Welcome to the superadmin dashboard!"
        icon={HiHome}
      />
    </div>
  );
}
