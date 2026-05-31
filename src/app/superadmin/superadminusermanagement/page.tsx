"use client";

import React from "react";
import PageHeader from "@/components/shared/pageHeader";
import { HiOutlineUserGroup } from "react-icons/hi";

export default function UserManagementPage() {
  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        title="User Management"
        description="Create, edit, and deactivate user accounts"
        icon={HiOutlineUserGroup}
      />
    </div>
  );
}
