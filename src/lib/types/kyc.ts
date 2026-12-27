import { z } from "zod";

// Only the verification ID is valid for review actions. A user ID is not interchangeable.
export const kycApplicantSchema = z.object({
  verificationId: z.string().min(1),
  lastName: z.string(),
  firstName: z.string(),
  email: z.string(),
  jobTitle: z.string().nullish(),
  organization: z.string().nullish(),
});

export const kycDocumentSchema = z.object({
  name: z.string().min(1),
  mimeType: z.string(),
  size: z.number().int().nonnegative(),
  url: z.url({ protocol: /^https?$/ }),
});

export type KycApplicant = z.infer<typeof kycApplicantSchema>;
export type KycDocument = z.infer<typeof kycDocumentSchema>;
export type KycDecision = { verificationId: string } & (
  | { action: "approve" }
  | { action: "reject"; reason: string; resendLink: boolean }
);
