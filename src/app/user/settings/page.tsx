"use client";

import React from "react";
import PageHeader from "@/components/shared/pageHeader";
import UserInfoTab from "@/components/shared/userInfoTab";
import { HiCog } from "react-icons/hi2";

export default function UserSettingsPage() {
  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        title="User Settings"
        description="Manage your account settings and preferences"
        icon={HiCog}
      />

      <UserInfoTab />
    </div>
  );
}