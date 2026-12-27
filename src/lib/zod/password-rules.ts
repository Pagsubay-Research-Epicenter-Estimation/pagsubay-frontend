import { z } from "zod";

/**
 * The backend's sign-up password rules: class-validator's IsStrongPassword
 * with its defaults (at least 8 characters, one each of lowercase, uppercase,
 * number and symbol). The symbols are the ones validator.js counts.
 */
export const PASSWORD_RULES = [
  { id: "length", label: "8+ characters", missing: "at least 8 characters", test: (p: string) => p.length >= 8 },
  { id: "uppercase", label: "uppercase", missing: "an uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "lowercase", label: "lowercase", missing: "a lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { id: "number", label: "number", missing: "a number", test: (p: string) => /[0-9]/.test(p) },
  {
    id: "symbol",
    label: "symbol",
    missing: "a symbol",
    test: (p: string) => /[-#!$@£%^&*()_+|~=`{}[\]:";'<>?,./\\ ]/.test(p),
  },
] as const;

/** "a number and a symbol" for the rules a password misses. */
function listMissing(password: string) {
  const missing = PASSWORD_RULES.filter((rule) => !rule.test(password)).map((rule) => rule.missing);
  if (missing.length <= 1) return missing.join("");
  return `${missing.slice(0, -1).join(", ")} and ${missing.at(-1)}`;
}

/** A sign-up password the backend will accept. */
export const strongPasswordChecker = z.string().superRefine((password, context) => {
  if (password.length === 0) {
    context.addIssue({ code: "custom", message: "Password is required" });
    return;
  }
  const missing = listMissing(password);
  if (missing) context.addIssue({ code: "custom", message: `Password needs ${missing}` });
});
