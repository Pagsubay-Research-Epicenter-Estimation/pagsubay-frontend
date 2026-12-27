import { emailChecker, requiredString } from "@/lib/zod/emailChecker";
import { strongPasswordChecker } from "@/lib/zod/password-rules";

export type RegistrationValues = {
  email: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  organization: string;
  password: string;
  confirmPassword: string;
  files: File[];
};

export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

/** The fields in the order they appear, for focusing the first one in error. */
export const FIELD_ORDER = [
  "email",
  "firstName",
  "lastName",
  "jobTitle",
  "organization",
  "password",
  "confirmPassword",
  "files",
] as const satisfies readonly (keyof RegistrationValues)[];

/** Each field's problem, beside it; empty when the form can be sent. */
export function validateRegistration(values: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {};

  const required = [
    { key: "firstName", label: "First name" },
    { key: "lastName", label: "Last name" },
    { key: "jobTitle", label: "Job title" },
    { key: "organization", label: "Organization" },
  ] as const;
  for (const { key, label } of required) {
    const result = requiredString(label).safeParse(values[key].trim());
    if (!result.success) errors[key] = result.error.issues[0]?.message;
  }

  const email = emailChecker.safeParse(values.email);
  if (!email.success) errors.email = email.error.issues[0]?.message;

  const password = strongPasswordChecker.safeParse(values.password);
  if (!password.success) errors.password = password.error.issues[0]?.message;

  if (!values.confirmPassword) errors.confirmPassword = "Confirm your password";
  else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Passwords do not match";
  }

  if (values.files.length === 0) errors.files = "Add at least one supporting document.";

  return errors;
}
