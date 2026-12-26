"use client";

import AuthBoundary from "@/components/layout/auth-boundary";
import AppShell from "@/components/layout/app-shell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthBoundary requiredRole="ADMIN">
      <AppShell role="admin">{children}</AppShell>
    </AuthBoundary>
  );
}
