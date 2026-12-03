"use client";

import React from "react";
import PageHeader from "@/components/shared/pageHeader";
import { CiSettings } from "react-icons/ci";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        title="Admin Settings"
        description="Manage your account settings and preferences"
        icon={CiSettings}
      />
    </div>
  );
}
