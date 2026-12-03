"use client";

import React from "react";
import AuthBoundary from "@/components/layout/auth-boundary";
import Sidebar from "@/components/layout/sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthBoundary requiredRole="ADMIN">
      <div className="flex h-screen overflow-hidden bg-slate-200">
        <Sidebar role="admin" />

        <main className="flex-1 min-h-0 overflow-y-auto p-8">{children}</main>
      </div>
    </AuthBoundary>
  );
}
