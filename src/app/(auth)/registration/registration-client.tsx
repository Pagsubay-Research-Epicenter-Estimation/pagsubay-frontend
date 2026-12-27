"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import {
  emailChecker,
  passwordChecker,
  requiredString,
} from "@/lib/zod/emailChecker";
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
import { toast } from "sonner";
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

const cardClassName =
  "w-full rounded-md border border-pagsubay-slate-200 bg-white p-6 shadow-sm sm:p-8";

export default function RegistrationClient({
  invitationToken,
}: {
  invitationToken: string;
}) {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [showPassword, setShowPassword] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  // A refused registration, shown by the button rather than in a toast.
  const [formError, setFormError] = useState<string | null>(null);
  const baseId = useId();
  const fieldId = (field: keyof RegistrationErrors) => `${baseId}-${field}`;
  const headingId = `${baseId}-heading`;
  const filesLabelId = `${baseId}-files-label`;
  const invitation = useSignupInvitation(invitationToken);
  const email = invitation.data?.data?.email ?? "";
  const invalidInvitation =
    !invitationToken.trim() ||
    invitation.error instanceof InvalidInvitationError ||
    (invitation.isSuccess && invitation.data?.data?.valid !== true);
  const { mutateAsync: register, isPending: isSubmitting } = useRegistration();
  const uploads = useDocumentUploads();

  useEffect(() => {
    if (invalidInvitation) router.replace("/login");
  }, [invalidInvitation, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (invalidInvitation || !invitation.isSuccess || invitation.isError) return;
    setFormError(null);

    const nextErrors: RegistrationErrors = {};

    const requiredFields = [
      { key: "firstName", label: "First name", value: firstName },
      { key: "lastName", label: "Last name", value: lastName },
      { key: "jobTitle", label: "Job title", value: jobTitle },
      { key: "organization", label: "Organization", value: organization },
    ] as const;

    requiredFields.forEach(({ key, label, value }) => {
      const result = requiredString(label).safeParse(value);
      if (!result.success) {
        nextErrors[key] = result.error.issues[0]?.message;
      }
    });

    const emailResult = emailChecker.safeParse(email);
    if (!emailResult.success) {
      nextErrors.email = emailResult.error.issues[0]?.message;
    }

    const passwordResult = passwordChecker.safeParse(password);
    if (!passwordResult.success) {
      nextErrors.password = passwordResult.error.issues[0]?.message;
    }

    const confirmPasswordResult = passwordChecker.safeParse(confirmPassword);
    if (!confirmPasswordResult.success) {
      nextErrors.confirmPassword =
        confirmPasswordResult.error.issues[0]?.message;
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }

    if (!invitationToken) {
      nextErrors.email = "Missing invitation token.";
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

    try {
      await register({
        token: invitationToken,
        firstName,
        lastName,
        jobTitle,
        organization,
        password,
        files,
        statuses: uploads.statuses,
        onStatus: uploads.setStatus,
      });

      toast.success("Registration completed. Please wait for verification.");
      router.replace("/login");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Registration failed.";
      setFormError(message);
    }
  };

  if (invalidInvitation || invitation.isPending) {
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
              className="size-6 text-pagsubay-red-600"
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
          Create your Pagsubay account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-pagsubay-slate-600">
          Fill in your details and upload your supporting documents. PHIVOLCS
          staff review them before your account is approved.
        </p>

        {/* noValidate: the checks above show their messages in place of the browser's bubbles. */}
        <form
          noValidate
          aria-labelledby={headingId}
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
              error={errors.firstName}
            />
            <TextField
              id={fieldId("lastName")}
              label="Last name"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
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
              error={errors.jobTitle}
            />
            <TextField
              id={fieldId("organization")}
              label="Organization"
              autoComplete="organization"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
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
              onChange={(e) => setPassword(e.target.value)}
              hint="At least 8 characters."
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
              }}
              accept=".pdf,.doc,.docx,.xls,.xlsx"
              multiple={true}
              maxSizeMB={5}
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
                Creating account…
              </>
            ) : (
              "Create account"
            )}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
