"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/lib/queries/auth-queries";
import { canAccess, getHomeRoute } from "@/lib/auth/access";
import type { Role } from "@/lib/types/auth";
import { primaryButtonClassName } from "@/components/shared/formControls";

export default function AuthBoundary({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole?: Role;
}) {
  const { data: user, isPending, isError, isFetching, refetch } = useUser();
  const router = useRouter();
  const destination = user
    ? !requiredRole || !canAccess(user.role, requiredRole)
      ? getHomeRoute(user.role)
      : null
    : requiredRole
      ? "/login"
      : null;

  useEffect(() => {
    if (!isPending && !isError && destination) router.replace(destination);
  }, [destination, isPending, isError, router]);

  if (isError)
    return (
      <div
        role="alert"
        className="flex min-h-dvh flex-col items-center justify-center gap-2 px-6 text-center"
      >
        <p className="text-base font-semibold text-pagsubay-slate-900">
          Unable to verify your session
        </p>
        <p className="max-w-sm text-sm text-pagsubay-slate-600">
          Check your connection and try again. If it keeps failing, contact your
          PHIVOLCS administrator.
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className={`${primaryButtonClassName} mt-2`}
        >
          {isFetching ? "Trying again…" : "Try again"}
        </button>
      </div>
    );
  if (isPending || destination)
    return (
      // Shown only if the check takes a moment, so a quick one doesn't flash.
      <div
        role="status"
        className="flex min-h-dvh animate-[pagsubay-reveal_200ms_ease-out_400ms_both] items-center justify-center gap-2.5 text-sm text-pagsubay-slate-600"
      >
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-pagsubay-slate-300 border-t-pagsubay-sky-700 motion-reduce:animate-none"
        />
        Checking session…
      </div>
    );
  return children;
}
