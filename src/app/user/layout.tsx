"use client";

import AuthBoundary from "@/components/layout/auth-boundary";
import AppShell from "@/components/layout/app-shell";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthBoundary requiredRole="USER">
      <AppShell role="user">{children}</AppShell>
    </AuthBoundary>
  );
}
