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

export const dynamic = "force-dynamic";

export default function RegistrationPage() {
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
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    jobTitle?: string;
    organization?: string;
    confirmPassword?: string;
    files?: string;
  }>({});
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

    const nextErrors: {
      email?: string;
      password?: string;
      firstName?: string;
      lastName?: string;
      jobTitle?: string;
      organization?: string;
      confirmPassword?: string;
      files?: string;
    } = {};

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
    <div className="flex h-screen items-center justify-center bg-linear-to-r from-pagsubay-sky-400 via-pagsubay-sky-500 to-pagsubay-sky-700">
      <div className="flex h-[85vh] w-[70vw] bg-white rounded-4xl shadow-xl overflow-hidden">
        <div className="relative w-1/2 h-full">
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

        <div className="w-1/2 h-full py-6 flex flex-col items-center bg-pagsubay-slate-100 relative px-12 overflow-hidden">
          <h1 className="text-2xl font-bold text-pagsubay-slate-800 leading-tight">
            Create an Account
          </h1>
          <p className="text-pagsubay-slate-600 text-[12px] mt-1 mb-2">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendis
            se semper. Lorem ipsum dolor sit amet,
          </p>

          <form className="w-full flex flex-col gap-2" onSubmit={handleSubmit}>
            <div>
              <label className="text-xs font-medium text-pagsubay-slate-800">
                First Name *
              </label>

              <div className="flex items-center gap-3 bg-white rounded-sm px-3 py-1 border-2 border-pagsubay-slate-200 shadow-lg">
                <input
                  placeholder="Juan Carlos"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs text-pagsubay-slate-700 placeholder-pagsubay-slate-400"
                />
              </div>

              {errors.firstName && (
                <p className="mt-1 text-xs text-red-600">{errors.firstName}</p>
              )}
            </div>
            <div>
              <label className="text-xs  font-medium text-pagsubay-slate-800">
                Last Name *
              </label>

              <div className="flex items-center gap-3 bg-white rounded-sm px-3 py-1 border-2 border-pagsubay-slate-200 shadow-lg">
                <input
                  placeholder="Santos"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs text-pagsubay-slate-700 placeholder-pagsubay-slate-400"
                />
              </div>

              {errors.lastName && (
                <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-pagsubay-slate-800">
                Email
              </label>

              <div className="flex items-center gap-3 bg-white rounded-sm px-3 py-1 border-2 border-pagsubay-slate-200 shadow-lg">
                <input
                  placeholder="@phivolcs.dost.gov.ph"
                  value={email}
                  readOnly
                  disabled={isInvitationLoading}
                  className="w-full bg-transparent outline-none text-xs text-pagsubay-slate-700 placeholder-pagsubay-slate-400"
                />
              </div>

              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email}</p>
              )}
              {invitationError && !errors.email && (
                <p className="mt-1 text-xs text-red-600">{invitationError}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-pagsubay-slate-800">
                Job Title *
              </label>

              <div className="flex items-center gap-3 bg-white rounded-sm px-3 py-1 border-2 border-pagsubay-slate-200 shadow-lg">
                <input
                  placeholder="Researcher"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs text-pagsubay-slate-700 placeholder-pagsubay-slate-400"
                />
              </div>

              {errors.jobTitle && (
                <p className="mt-1 text-xs text-red-600">{errors.jobTitle}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-pagsubay-slate-800">
                Organization *
              </label>

              <div className="flex items-center gap-3 bg-white rounded-sm px-3 py-1 border-2 border-pagsubay-slate-200 shadow-lg">
                <input
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs text-pagsubay-slate-700 placeholder-pagsubay-slate-400"
                />
              </div>

              {errors.organization && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.organization}
                </p>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-pagsubay-slate-800">
                Password *
              </label>
              <div className="flex items-center gap-3 bg-white rounded-sm px-3 py-1 border-2 border-pagsubay-slate-200 shadow-lg">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs text-pagsubay-slate-700 placeholder-pagsubay-slate-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-pagsubay-slate-600 cursor-pointer "
                >
                  {showPassword ? (
                    <HiEyeOff className="h-5 w-5" />
                  ) : (
                    <HiEye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-pagsubay-slate-800">
                Confirm Password *
              </label>
              <div className="flex items-center gap-3 bg-white rounded-sm px-3 py-1 border-2 border-pagsubay-slate-200 shadow-lg">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-transparent outline-none text-xs text-pagsubay-slate-700 placeholder-pagsubay-slate-600"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="text-pagsubay-slate-600 cursor-pointer "
                >
                  {showConfirmPassword ? (
                    <HiEyeOff className="h-5 w-5" />
                  ) : (
                    <HiEye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-pagsubay-slate-800">
                Supporting File/s
              </label>

              <div className="mt-1">
                <Dropbox
                  onFilesSelected={(selectedFiles) => setFiles(selectedFiles)}
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                  multiple={true}
                  maxSizeMB={5}
                />
              </div>
              {files.length > 0 && (
                <p className="mt-2 text-xs text-pagsubay-sky-700 font-medium">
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
              className="w-full mt-2 cursor-pointer bg-pagsubay-sky-700 hover:bg-pagsubay-sky-600 text-white font-semibold py-1.5 rounded-md transition-colors disabled:cursor-not-allowed disabled:bg-pagsubay-slate-400"
            >
              {isSubmitting ? "Registering..." : "Register"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
