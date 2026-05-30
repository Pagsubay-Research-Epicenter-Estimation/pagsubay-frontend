"use client";

import React from "react";
import PageHeader from "@/components/shared/pageHeader";
import { HiHome } from "react-icons/hi2";

const UserDashboard = () => {
    return (
        <div className="space-y-6">
            <PageHeader title="User Dashboard" description="Welcome to your dashboard!" icon={HiHome} />

        </div>
    );
}

export default UserDashboard;