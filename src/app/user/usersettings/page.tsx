"use client";

import React from "react";
import PageHeader from "@/components/shared/pageHeader";
import UserInfoTab from "@/components/shared/userInfoTab";

export default function UserSettingsPage() {
  return (
    <div className="space-y-6 pt-2">
      <PageHeader />

      <UserInfoTab />
    </div>
  );
}