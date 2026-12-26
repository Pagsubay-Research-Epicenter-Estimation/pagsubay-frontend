"use client";

import AuthBoundary from "@/components/layout/auth-boundary";
import AppShell from "@/components/layout/app-shell";

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthBoundary requiredRole="SUPER_ADMIN">
      <AppShell role="superadmin">{children}</AppShell>
    </AuthBoundary>
  );
}
