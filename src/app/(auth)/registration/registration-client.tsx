"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Check, CircleCheck, LoaderCircle, TriangleAlert } from "lucide-react";
import { emailChecker, requiredString } from "@/lib/zod/emailChecker";
import { PASSWORD_RULES, strongPasswordChecker } from "@/lib/zod/password-rules";
import AuthLayout from "@/components/shared/authLayout";
import Dropbox from "@/components/shared/dropbox";
import {
  FieldError,
  FormAlert,
  PasswordToggle,
  TextField,
  errorIdFor,
  primaryButtonClassName,
} from "@/components/shared/formControls";
import { useSignupInvitation } from "@/lib/queries/auth-queries";
import { useRegistration } from "@/lib/mutations/auth-mutations";
import { useDocumentUploads } from "@/lib/mutations/use-document-uploads";
import { InvalidInvitationError } from "@/lib/auth/invitation-error";
import type { RegistrationPhase } from "@/lib/uploads/document-uploads";
import { cn } from "@/lib/utils";

type RegistrationErrors = {
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  organization?: string;
  confirmPassword?: string;
  files?: string;
};

/** The fields in the order they appear, for focusing the first one in error. */
const FIELD_ORDER = [
  "email",
  "firstName",
  "lastName",
  "jobTitle",
  "organization",
  "password",
  "confirmPassword",
  "files",
] as const satisfies readonly (keyof RegistrationErrors)[];

/** What the form accepts: images of IDs as well as PDFs. */
export const ACCEPTED_FILES = ".pdf,.jpg,.jpeg,.png";
export const MAX_FILE_SIZE_MB = 5;
/** The backend takes 5 uploads a minute, so a 6th file would always fail. */
export const MAX_FILES = 5;

const cardClassName =
  "w-full rounded-md border border-pagsubay-slate-200 bg-white p-6 shadow-sm sm:p-8";

const linkButtonClassName = cn(primaryButtonClassName, "mt-6 w-full");

/** Moves focus to a screen's heading as it appears, so it is read first. */
const focusOnMount = (heading: HTMLHeadingElement | null) => heading?.focus();

/** A short screen in place of the form, such as success or an expired link. */
function StatusCard({
  icon,
  title,
  children,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  action: React.ReactNode;
}) {
  return (
    <AuthLayout>
      <div className={cn(cardClassName, "max-w-[26rem]")}>
        {icon}
        <h1
          ref={focusOnMount}
          tabIndex={-1}
          className="mt-3 text-xl font-semibold leading-tight tracking-tight text-pagsubay-slate-900 outline-hidden"
        >
          {title}
        </h1>
        <div className="mt-2 text-sm leading-relaxed text-pagsubay-slate-600">{children}</div>
        {action}
      </div>
    </AuthLayout>
  );
}

/** The password rules, each ticked as the typed password meets it. */
function PasswordChecklist({ password }: { password: string }) {
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <span
            key={rule.id}
            className={cn(
              "inline-flex items-center gap-1",
              met ? "text-pagsubay-slate-800" : "text-pagsubay-slate-600",
            )}
          >
            {met ? (
              <Check className="size-3.5 shrink-0 text-pagsubay-sky-700" aria-hidden="true" />
            ) : (
              <span className="size-1 shrink-0 rounded-full bg-pagsubay-slate-400 mx-1.25" aria-hidden="true" />
            )}
            {rule.label}
            <span className="sr-only">{met ? " (met)" : " (not met yet)"}</span>
          </span>
        );
      })}
    </span>
  );
}

function submitLabel(phase: RegistrationPhase | null) {
  if (phase?.step === "uploading") return `Uploading ${phase.current} of ${phase.total}…`;
  return "Registering…";
}

export default function RegistrationClient({
  invitationToken,
}: {
  invitationToken: string;
}) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  // A refused registration, shown by the button rather than in a toast.
  const [formError, setFormError] = useState<string | null>(null);
  const [phase, setPhase] = useState<RegistrationPhase | null>(null);
  // The link expired while the form was open: an upload or completion said so.
  const [linkExpired, setLinkExpired] = useState(false);
  const [registered, setRegistered] = useState(false);
  const baseId = useId();
  const fieldId = (field: keyof RegistrationErrors) => `${baseId}-${field}`;
  const headingId = `${baseId}-heading`;
  const filesLabelId = `${baseId}-files-label`;
  const invitation = useSignupInvitation(invitationToken);
  const email = invitation.data?.data?.email ?? "";
  const invalidInvitation =
    linkExpired ||
    !invitationToken.trim() ||
    invitation.error instanceof InvalidInvitationError ||
    (invitation.isSuccess && invitation.data?.data?.valid !== true);
  const { mutateAsync: register, isPending: isSubmitting } = useRegistration();
  const uploads = useDocumentUploads();
  // isPending lands a render late: this stops a quick double press registering twice.
  const submittingRef = useRef(false);

  // Leaving mid-upload loses the attempt, so the browser asks first.
  const isUploading = phase?.step === "uploading";
  useEffect(() => {
    if (!isUploading) return;
    const confirmLeave = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", confirmLeave);
    return () => window.removeEventListener("beforeunload", confirmLeave);
  }, [isUploading]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting || invalidInvitation || !invitation.isSuccess || invitation.isError) return;
    setFormError(null);

    const nextErrors: RegistrationErrors = {};

    const requiredFields = [
      { key: "firstName", label: "First name", value: firstName },
      { key: "lastName", label: "Last name", value: lastName },
      { key: "jobTitle", label: "Job title", value: jobTitle },
      { key: "organization", label: "Organization", value: organization },
    ] as const;

    requiredFields.forEach(({ key, label, value }) => {
      const result = requiredString(label).safeParse(value.trim());
      if (!result.success) {
        nextErrors[key] = result.error.issues[0]?.message;
      }
    });

    const emailResult = emailChecker.safeParse(email);
    if (!emailResult.success) {
      nextErrors.email = emailResult.error.issues[0]?.message;
    }

    const passwordResult = strongPasswordChecker.safeParse(password);
    if (!passwordResult.success) {
      nextErrors.password = passwordResult.error.issues[0]?.message;
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Confirm your password";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }

    if (files.length === 0) {
      nextErrors.files = "Add at least one supporting document.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      // The form is long: bring the first problem into view and focus.
      const first = FIELD_ORDER.find((field) => field in nextErrors);
      if (first) document.getElementById(fieldId(first))?.focus();
      return;
    }

    submittingRef.current = true;
    try {
      await register({
        token: invitationToken,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        jobTitle: jobTitle.trim(),
        organization: organization.trim(),
        password,
        files,
        statuses: uploads.statuses,
        onStatus: uploads.setStatus,
        onPhase: setPhase,
      });
      setRegistered(true);
    } catch (error) {
      if (error instanceof InvalidInvitationError) {
        setLinkExpired(true);
        return;
      }
      setFormError(error instanceof Error ? error.message : "Registration failed.");
    } finally {
      submittingRef.current = false;
      setPhase(null);
    }
  };

  if (registered) {
    return (
      <StatusCard
        icon={<CircleCheck className="size-6 text-pagsubay-sky-700" aria-hidden="true" />}
        title="Application under review"
        action={
          <Link href="/login" className={linkButtonClassName}>
            Go to sign in
          </Link>
        }
      >
        <p>
          Thank you. PHIVOLCS staff are reviewing your supporting documents. We&apos;ll email{" "}
          <span className="font-semibold break-words text-pagsubay-slate-900">{email}</span> once
          your account is approved, and then you can sign in.
        </p>
      </StatusCard>
    );
  }

  if (invalidInvitation) {
    return (
      <StatusCard
        icon={<TriangleAlert className="size-6 text-pagsubay-red-700" aria-hidden="true" />}
        title="This invitation link can't be used"
        action={
          <Link href="/login" className={linkButtonClassName}>
            Go to sign in
          </Link>
        }
      >
        <p>
          It is invalid, has expired or has already been used. Ask your PHIVOLCS administrator
          to send you a new invitation.
        </p>
      </StatusCard>
    );
  }

  if (invitation.isPending) {
    return (
      <AuthLayout>
        <div
          role="status"
          className={cn(cardClassName, "flex max-w-[26rem] items-center gap-3")}
        >
          <LoaderCircle
            className="size-5 shrink-0 animate-spin text-pagsubay-sky-700 motion-reduce:animate-none"
            aria-hidden="true"
          />
          <p className="text-sm text-pagsubay-slate-700">
            Checking your invitation…
          </p>
        </div>
      </AuthLayout>
    );
  }

  if (invitation.isError) {
    return (
      <AuthLayout>
        <div className={cn(cardClassName, "max-w-[26rem]")}>
          <div role="alert">
            <TriangleAlert
              className="size-6 text-pagsubay-red-700"
              aria-hidden="true"
            />
            <h1 className="mt-3 text-xl font-semibold leading-tight tracking-tight text-pagsubay-slate-900">
              Unable to verify your invitation
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-pagsubay-slate-600">
              Check your connection and try again. If it keeps failing,
              contact your PHIVOLCS administrator.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void invitation.refetch()}
            disabled={invitation.isFetching}
            className={cn(primaryButtonClassName, "mt-6 w-full")}
          >
            {invitation.isFetching ? "Trying again…" : "Try again"}
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className={cn(cardClassName, "max-w-2xl")}>
        <h1
          id={headingId}
          className="text-2xl font-semibold leading-tight tracking-tight text-pagsubay-slate-900"
        >
          Create an account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-pagsubay-slate-600">
          Fill in your details and upload your supporting documents. PHIVOLCS
          staff review them before your account is approved.
        </p>

        {/* noValidate: the checks above show their messages in place of the browser's bubbles. */}
        <form
          noValidate
          aria-labelledby={headingId}
          aria-busy={isSubmitting}
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col gap-4"
        >
          <TextField
            id={fieldId("email")}
            label="Email"
            type="email"
            value={email}
            readOnly
            hint="The address your invitation was sent to."
            error={errors.email}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={fieldId("firstName")}
              label="First name"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              disabled={isSubmitting}
              error={errors.firstName}
            />
            <TextField
              id={fieldId("lastName")}
              label="Last name"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              disabled={isSubmitting}
              error={errors.lastName}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={fieldId("jobTitle")}
              label="Job title"
              autoComplete="organization-title"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              disabled={isSubmitting}
              error={errors.jobTitle}
            />
            <TextField
              id={fieldId("organization")}
              label="Organization"
              autoComplete="organization"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              disabled={isSubmitting}
              error={errors.organization}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={fieldId("password")}
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                // The checklist takes the error's place again as they fix it.
                if (errors.password) setErrors({ ...errors, password: undefined });
              }}
              disabled={isSubmitting}
              hint={<PasswordChecklist password={password} />}
              error={errors.password}
              action={
                <PasswordToggle
                  shown={showPassword}
                  onToggle={() => setShowPassword(!showPassword)}
                  controls={fieldId("password")}
                />
              }
            />
            <TextField
              id={fieldId("confirmPassword")}
              label="Confirm password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isSubmitting}
              error={errors.confirmPassword}
              action={
                <PasswordToggle
                  shown={showConfirmPassword}
                  onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                  controls={fieldId("confirmPassword")}
                  label="Show confirm password"
                />
              }
            />
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <label
              id={filesLabelId}
              htmlFor={fieldId("files")}
              className="text-sm font-semibold text-pagsubay-slate-700"
            >
              Supporting documents
            </label>
            <Dropbox
              id={fieldId("files")}
              aria-labelledby={filesLabelId}
              aria-describedby={errors.files ? errorIdFor(fieldId("files")) : undefined}
              aria-invalid={Boolean(errors.files)}
              files={files}
              statuses={uploads.statuses}
              onFilesChange={(selectedFiles) => {
                setFiles(selectedFiles);
                uploads.keepOnly(selectedFiles);
                if (selectedFiles.length > 0 && errors.files) {
                  setErrors({ ...errors, files: undefined });
                }
              }}
              accept={ACCEPTED_FILES}
              multiple={true}
              maxSizeMB={MAX_FILE_SIZE_MB}
              maxFiles={MAX_FILES}
              disabled={isSubmitting}
            />
            {errors.files ? (
              <FieldError id={errorIdFor(fieldId("files"))}>{errors.files}</FieldError>
            ) : null}
          </div>

          {formError ? <FormAlert>{formError}</FormAlert> : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className={cn(primaryButtonClassName, "mt-2 w-full")}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                {submitLabel(phase)}
              </>
            ) : (
              "Register"
            )}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
