"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HiEye, HiEyeOff } from "react-icons/hi";
import {
  emailChecker,
  passwordChecker,
  requiredString,
} from "@/lib/zod/emailChecker";
import PhivolcsLogo from "@/components/shared/phivolcslogo";
import Dropbox from "@/components/shared/dropbox";
import {
  completeSignUp,
  type VerificationDocument,
  uploadVerificationDocument,
  validateSignUp,
} from "../../../lib/api/services/auth";
import { toast } from "sonner";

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

type RegistrationFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  action?: React.ReactNode;
};

function RegistrationField({
  label,
  error,
  action,
  className = "",
  ...inputProps
}: RegistrationFieldProps) {
  return (
    <div className="min-w-0">
      <label className="text-xs font-medium text-pagsubay-slate-800">
        {label}
      </label>
      <div className="mt-1 flex h-8 items-center gap-3 rounded-sm border-2 border-pagsubay-slate-200 bg-white px-3 shadow-md">
        <input
          {...inputProps}
          className={`w-full min-w-0 bg-transparent text-xs text-pagsubay-slate-700 outline-none placeholder:text-pagsubay-slate-400 ${className}`}
        />
        {action}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function RegistrationClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const invitationToken = searchParams.get("token") ?? "";

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [showPassword, setShowPassword] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(true);
  const [email, setEmail] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [isInvitationLoading, setIsInvitationLoading] = useState(true);
  const [invitationError, setInvitationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isActive = true;

    const loadInvitation = async () => {
      if (!invitationToken) {
        setInvitationError("Missing invitation token.");
        setIsInvitationLoading(false);
        return;
      }

      try {
        const result = await validateSignUp(invitationToken);
        if (!isActive) return;

        setEmail(result.data.email);
      } catch (error) {
        if (!isActive) return;
        const message =
          error instanceof Error ? error.message : "Invalid invitation link.";
        setInvitationError(message);
      } finally {
        if (isActive) {
          setIsInvitationLoading(false);
        }
      }
    };

    loadInvitation();

    return () => {
      isActive = false;
    };
  }, [invitationToken]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextErrors: RegistrationErrors = {};

    const requiredFields = [
      { key: "firstName", label: "First Name", value: firstName },
      { key: "lastName", label: "Last Name", value: lastName },
      { key: "jobTitle", label: "Job Title", value: jobTitle },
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
      nextErrors.files = "At least one supporting file is required.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const uploadedDocuments: VerificationDocument[] = [];

      for (const file of files) {
        const document = await uploadVerificationDocument(
          invitationToken,
          file,
        );
        uploadedDocuments.push(document);
      }

      await completeSignUp({
        token: invitationToken,
        firstName,
        lastName,
        jobTitle,
        organization,
        password,
        documents: uploadedDocuments,
      });

      toast.success("Registration completed. Please wait for verification.");
      router.replace("/login");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Registration failed.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-linear-to-r from-pagsubay-sky-400 via-pagsubay-sky-500 to-pagsubay-sky-700 p-6">
      <div className="flex h-[min(92vh,780px)] w-[min(92vw,1280px)] overflow-hidden rounded-4xl bg-white shadow-xl">
        <div className="relative hidden h-full w-1/2 lg:block">
          <Image
            src="/loginPage_background.png"
            alt="Login Image"
            fill
            className="object-cover"
          />

          <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/70 to-transparent p-8">
            <p className="text-white/70 text-sm mb-2">Lorem ipsum dolor sit</p>
            <h2 className="text-white text-2xl font-bold leading-tight">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendis
              se semper.
            </h2>
            <PhivolcsLogo variant="with-text" size="h-14" className="w-32" />
          </div>
        </div>

        <div className="flex h-full w-full flex-col bg-pagsubay-slate-100 px-6 py-5 lg:w-1/2 lg:px-10">
          <div className="mx-auto flex min-h-0 w-full max-w-[560px] flex-1 flex-col">
            <div className="shrink-0 text-center">
              <h1 className="text-2xl font-bold leading-tight text-pagsubay-slate-800">
                Create an Account
              </h1>
              <p className="mx-auto mt-1 max-w-[460px] text-xs text-pagsubay-slate-600">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                Suspendis se semper. Lorem ipsum dolor sit amet,
              </p>
            </div>

            <form
              className="mt-3 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1"
              onSubmit={handleSubmit}
            >
              <div className="grid gap-2 sm:grid-cols-2">
                <RegistrationField
                  label="First Name *"
                  placeholder="Juan Carlos"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  error={errors.firstName}
                />
                <RegistrationField
                  label="Last Name *"
                  placeholder="Santos"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  error={errors.lastName}
                />
              </div>

              <RegistrationField
                label="Email"
                placeholder="@phivolcs.dost.gov.ph"
                value={email}
                readOnly
                disabled={isInvitationLoading}
                error={errors.email || invitationError || undefined}
              />

              <div className="grid gap-2 sm:grid-cols-2">
                <RegistrationField
                  label="Job Title *"
                  placeholder="Researcher"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  error={errors.jobTitle}
                />
                <RegistrationField
                  label="Organization *"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  error={errors.organization}
                />
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <RegistrationField
                  label="Password *"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                  action={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="shrink-0 cursor-pointer text-pagsubay-slate-600"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <HiEyeOff className="h-5 w-5" />
                      ) : (
                        <HiEye className="h-5 w-5" />
                      )}
                    </button>
                  }
                />
                <RegistrationField
                  label="Confirm Password *"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={errors.confirmPassword}
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="shrink-0 cursor-pointer text-pagsubay-slate-600"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? (
                        <HiEyeOff className="h-5 w-5" />
                      ) : (
                        <HiEye className="h-5 w-5" />
                      )}
                    </button>
                  }
                />
              </div>

              <div>
                <label className="text-xs font-medium text-pagsubay-slate-800">
                  Supporting File/s
                </label>
                <Dropbox
                  onFilesSelected={(selectedFiles) => setFiles(selectedFiles)}
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                  multiple={true}
                  maxSizeMB={5}
                  className="mt-1 gap-2 px-5 py-3 shadow-md"
                />
                {files.length > 0 && (
                  <p className="mt-1 text-xs font-medium text-pagsubay-sky-700">
                    {files.length} file(s) ready for upload
                  </p>
                )}
                {errors.files && (
                  <p className="mt-1 text-xs text-red-600">{errors.files}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={
                  isInvitationLoading || !!invitationError || isSubmitting
                }
                className="mt-1 w-full cursor-pointer rounded-md bg-pagsubay-sky-700 py-2 text-sm font-semibold text-white transition-colors hover:bg-pagsubay-sky-600 disabled:cursor-not-allowed disabled:bg-pagsubay-slate-400"
              >
                {isSubmitting ? "Registering..." : "Register"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
