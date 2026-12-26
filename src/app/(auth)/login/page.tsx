"use client";
import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { emailChecker, passwordChecker } from "@/lib/zod/emailChecker";
import { useLogin } from "@/lib/mutations/auth-mutations";
import { getHomeRoute } from "@/lib/auth/access";
import AuthBoundary from "@/components/layout/auth-boundary";
import AuthLayout from "@/components/shared/authLayout";
import {
  FormAlert,
  PasswordToggle,
  TextField,
  primaryButtonClassName,
} from "@/components/shared/formControls";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  return (
    // The session check's messages are sized to fill the screen; here they
    // take the form's place beside the brand panel instead.
    <AuthLayout className="[&>[role=alert]]:min-h-0 [&>[role=status]]:min-h-0">
      <AuthBoundary>
        <LoginForm />
      </AuthBoundary>
    </AuthLayout>
  );
}

function LoginForm() {
  const { mutateAsync: login, isPending: isSubmitting } = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  // A refused sign-in, shown in the form rather than a toast that fades.
  const [formError, setFormError] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const headingId = useId();
  const passwordId = useId();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const emailResult = emailChecker.safeParse(email.trim());
    const passwordResult = passwordChecker.safeParse(password);
    const nextErrors: { email?: string; password?: string } = {};
    if (!emailResult.success) {
      nextErrors.email = emailResult.error.issues[0]?.message;
    }
    if (!passwordResult.success) {
      nextErrors.password = passwordResult.error.issues[0]?.message;
    }
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      (nextErrors.email ? emailRef : passwordRef).current?.focus();
      return;
    }

    try {
      const result = await login({ email: email.trim(), password, rememberMe });
      const role = result.data.user.role;
      const welcomeMessage =
        role === "SUPER_ADMIN"
          ? "Welcome Super Admin"
          : role === "ADMIN"
            ? "Welcome Admin"
            : "Welcome User";

      toast.success(welcomeMessage);

      router.replace(getHomeRoute(role));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed.";
      setFormError(message);
    }
  };

  return (
    <div className="w-full max-w-[26rem] rounded-md border border-pagsubay-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1
        id={headingId}
        className="text-2xl font-semibold leading-tight tracking-tight text-pagsubay-slate-900"
      >
        Sign in to Pagsubay
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-pagsubay-slate-600">
        Earthquake intensity reports and epicenter estimates from the PHIVOLCS
        historical catalog.
      </p>

      {/* noValidate: the checks below show their messages in place of the browser's bubbles. */}
      <form
        noValidate
        aria-labelledby={headingId}
        onSubmit={handleSubmit}
        className="mt-6 flex flex-col gap-4"
      >
        {formError ? <FormAlert>{formError}</FormAlert> : null}

        <TextField
          ref={emailRef}
          label="Email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <TextField
          ref={passwordRef}
          id={passwordId}
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          action={
            <PasswordToggle
              shown={showPassword}
              onToggle={() => setShowPassword(!showPassword)}
              controls={passwordId}
            />
          }
        />

        <label className="flex w-fit cursor-pointer items-center gap-2.5 py-1 text-sm text-pagsubay-slate-700 has-[:disabled]:cursor-not-allowed has-[:disabled]:text-pagsubay-slate-600">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            disabled={isSubmitting}
            className="size-4 shrink-0 cursor-pointer accent-pagsubay-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 disabled:cursor-not-allowed"
          />
          Remember me for 30 days
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(primaryButtonClassName, "mt-1 w-full")}
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>

      <div className="mt-6 space-y-2 border-t border-pagsubay-slate-200 pt-5 text-sm leading-relaxed text-pagsubay-slate-600">
        <p>
          <span className="font-semibold text-pagsubay-slate-800">
            Pagsubay is invite-only.
          </span>{" "}
          Your PHIVOLCS administrator sends the invitation that sets up your
          account.
        </p>
        <p>
          <span className="font-semibold text-pagsubay-slate-800">
            Forgot your password?
          </span>{" "}
          Contact your PHIVOLCS administrator.
        </p>
      </div>
    </div>
  );
}
