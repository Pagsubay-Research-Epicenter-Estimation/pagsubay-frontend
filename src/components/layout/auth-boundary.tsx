"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/lib/queries/auth-queries";
import { canAccess, getHomeRoute } from "@/lib/auth/access";
import type { Role } from "@/lib/types/auth";

export default function AuthBoundary({
  children,
  minimumRole,
}: {
  children: React.ReactNode;
  minimumRole?: Role;
}) {
  const { data: user, isPending, isError, refetch } = useUser();
  const router = useRouter();
  const destination = user
    ? !minimumRole || !canAccess(user.role, minimumRole)
      ? getHomeRoute(user.role)
      : null
    : minimumRole
      ? "/login"
      : null;

  useEffect(() => {
    if (!isPending && !isError && destination) router.replace(destination);
  }, [destination, isPending, isError, router]);

  if (isError)
    return (
      <div
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center gap-4"
      >
        <p>
          Unable to verify your session. Check your connection and try again.
        </p>
        <button onClick={() => void refetch()} className="underline">
          Try again
        </button>
      </div>
    );
  if (isPending || destination)
    return (
      <div
        role="status"
        className="flex min-h-screen items-center justify-center"
      >
        Checking session...
      </div>
    );
  return children;
}
