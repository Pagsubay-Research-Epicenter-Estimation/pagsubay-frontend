"use client"

import React, { useEffect, useId, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { useUserTabStore } from "@/stores/useUserTabStore";
import { useUser } from "@/lib/queries/auth-queries";
import { YearDropdown } from "../features/yeardropdown";
import IntensityDropdown from "../features/intensitydropdown";
import { RadiusDropdown } from "../features/radiusdropdown";
import {
  TextField,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/components/shared/formControls";
import {
  HISTORICAL_CATALOG_FIRST_YEAR,
  HISTORICAL_CATALOG_RADIUS_LIMITS,
  getCurrentCatalogMonth,
} from "@/lib/config/historical-catalog";
import type { Role } from "@/lib/types/auth";
import { cn } from "@/lib/utils";

type ProfileDraft = {
  displayName: string;
  email: string;
  password: string;
  jobTitle: string;
  organization: string;
  confirmPassword: string;
};

const ROLE_LABELS: Record<Role, string> = {
  USER: "User",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super admin",
};

/** A white settings card: its title on a hairline-ruled header, then its body. */
function SettingsCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="rounded-md border border-pagsubay-slate-200 bg-white shadow-sm"
    >
      <div className="flex min-h-14 items-center justify-between gap-4 border-b border-pagsubay-slate-200 px-5 py-2">
        <h2 id={headingId} className="text-base font-semibold text-pagsubay-slate-900">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** One label and value. A missing value says so instead of showing a stand-in. */
function DetailRow({
  label,
  value,
  isLoading = false,
}: {
  label: string;
  value: React.ReactNode;
  isLoading?: boolean;
}) {
  return (
    <div className="grid gap-1 px-5 py-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
      <dt className="text-sm text-pagsubay-slate-600">{label}</dt>
      <dd className="min-w-0 break-words text-sm font-medium text-pagsubay-slate-900">
        {isLoading ? (
          <>
            <span
              aria-hidden="true"
              className="inline-block h-4 w-40 max-w-full animate-pulse rounded bg-pagsubay-slate-200 align-middle motion-reduce:animate-none"
            />
            <span className="sr-only">Loading</span>
          </>
        ) : value ? (
          value
        ) : (
          <span className="font-normal text-pagsubay-slate-600">Not set</span>
        )}
      </dd>
    </div>
  );
}

export default function UserInfoTab() {

  const { isEditing, toggleEditing } = useUserTabStore();
  const { data: user, isLoading } = useUser();

  // Empty when unknown: the rows then say "Not set" rather than show made-up details.
  const displayName = user ? `${user.firstName} ${user.lastName}`.trim() : "";
  const roleLabel = user ? (ROLE_LABELS[user.role] ?? user.role) : "";
  const organization = user?.organization?.trim() ?? "";
  const email = user?.email ?? "";
  const jobTitle = user?.jobtitle?.trim() ?? "";
  const latestCatalogYear = Number(getCurrentCatalogMonth().slice(0, 4));

  const [draft, setDraft] = useState<ProfileDraft>({
    displayName,
    email,
    password: "",
    jobTitle,
    organization,
    confirmPassword: "",
  });

  // Switching modes removes the button that was pressed, so focus moves on:
  // into the first field when editing starts, back to Edit when it ends.
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (isEditing ? firstFieldRef : editButtonRef).current?.focus();
  }, [isEditing]);

  const handleDraftChange = (field: keyof ProfileDraft) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleEditClick = () => {
    setDraft({
      displayName,
      email,
      password: "",
      jobTitle,
      organization,
      confirmPassword: "",
    });
    moveFocus.current = true;
    toggleEditing();
  };

  const handleCancelEdit = () => {
    setDraft({
      displayName,
      email,
      password: "",
      jobTitle,
      organization,
      confirmPassword: "",
    });
    moveFocus.current = true;
    toggleEditing();
  };

  const handleApplyEdit = () => {
    moveFocus.current = true;
    toggleEditing();
  };

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <SettingsCard
        title="Profile Information"
        action={
          !isEditing ? (
            <button
              ref={editButtonRef}
              type="button"
              onClick={handleEditClick}
              className={cn(secondaryButtonClassName, "h-9 px-3")}
            >
              <Pencil className="size-4" aria-hidden="true" />
              Edit<span className="sr-only"> profile information</span>
            </button>
          ) : null
        }
      >
        {isEditing ? (
          <>
            <div className="grid gap-4 p-5 md:grid-cols-2">
              <TextField
                ref={firstFieldRef}
                label="Display name"
                autoComplete="name"
                value={draft.displayName}
                onChange={handleDraftChange("displayName")}
              />
              <TextField
                label="Email"
                type="email"
                autoComplete="email"
                value={draft.email}
                onChange={handleDraftChange("email")}
              />
              <TextField
                label="Job title"
                autoComplete="organization-title"
                value={draft.jobTitle}
                onChange={handleDraftChange("jobTitle")}
              />
              <TextField
                label="Organization"
                autoComplete="organization"
                value={draft.organization}
                onChange={handleDraftChange("organization")}
              />
              <TextField
                label="Password"
                type="password"
                autoComplete="new-password"
                value={draft.password}
                onChange={handleDraftChange("password")}
              />
              <TextField
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                value={draft.confirmPassword}
                onChange={handleDraftChange("confirmPassword")}
              />
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-pagsubay-slate-200 px-5 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCancelEdit}
                className={cn(secondaryButtonClassName, "sm:min-w-28")}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyEdit}
                className={cn(primaryButtonClassName, "sm:min-w-28")}
              >
                Apply
              </button>
            </div>
          </>
        ) : (
          <dl className="divide-y divide-pagsubay-slate-200">
            <DetailRow label="Display name" value={displayName} isLoading={isLoading} />
            <DetailRow label="Email" value={email} isLoading={isLoading} />
            <DetailRow label="Role" value={roleLabel} isLoading={isLoading} />
            <DetailRow label="Organization" value={organization} isLoading={isLoading} />
            <DetailRow label="Job title" value={jobTitle} isLoading={isLoading} />
            <DetailRow
              label="Password"
              value={
                <>
                  <span aria-hidden="true" className="tracking-[0.2em]">
                    ••••••••
                  </span>
                  <span className="sr-only">Hidden</span>
                </>
              }
            />
          </dl>
        )}
      </SettingsCard>

      <SettingsCard title="Default Analysis Preferences">
        <div className="grid gap-4 p-5 md:grid-cols-3">
          <div className="flex min-w-0 items-center">
            <YearDropdown
              minYear={HISTORICAL_CATALOG_FIRST_YEAR}
              maxYear={latestCatalogYear}
            />
          </div>
          <div className="flex min-w-0 items-center">
            <IntensityDropdown />
          </div>
          <div className="flex min-w-0 items-center">
            {/*
              The ring shows keyboard focus (the input inside has none), and
              the divider goes because the arrows are taller than this box.
            */}
            <RadiusDropdown
              className="w-full"
              controlClassName="focus-within:border-pagsubay-sky-600 focus-within:ring-2 focus-within:ring-pagsubay-sky-600/20"
              stepperClassName="border-l-0"
              min={HISTORICAL_CATALOG_RADIUS_LIMITS.min}
              max={HISTORICAL_CATALOG_RADIUS_LIMITS.max}
            />
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="Computation Settings">
        <p className="px-5 py-4 text-sm text-pagsubay-slate-600">Not available yet.</p>
      </SettingsCard>
    </div>
  );
}
