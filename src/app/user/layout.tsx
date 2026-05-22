"use client";

import React from "react";
import Sidebar from "@/components/layout/sidebar";

export default function UserLayout({
  children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-slate-200">
            {/* Left sidebar component goes here */}
            <Sidebar />

            {/* Main dashboard content on the right */}
                <main className="flex-1 overflow-y-auto p-8 space-y-6">
                    {children}
                </main>
        </div>
    );
}