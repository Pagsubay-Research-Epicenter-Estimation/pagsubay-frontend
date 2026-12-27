import { z } from "zod";
import { API_BASE_URL } from "@/lib/config/api";
import { apiFetch } from "@/lib/request";
import {
  kycApplicantSchema,
  kycDocumentSchema,
  type KycApplicant,
  type KycDecision,
  type KycDocument,
} from "@/lib/types/kyc";

const endpoint = `${API_BASE_URL}/admin/verifications`;
const useFixtures =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_KYC_MOCKS === "true";

// Provisional read contracts until the backend implements the review queue and signed URLs.
const pendingResponse = z.object({ data: z.object({ verifications: kycApplicantSchema.array() }) });
const documentsResponse = z.object({ data: z.object({ documents: kycDocumentSchema.array() }) });

export async function fetchPendingVerifications(signal?: AbortSignal): Promise<KycApplicant[]> {
  if (useFixtures) return (await import("./kyc-fixtures")).pendingApplications();

  const response = await apiFetch(`${endpoint}/pending`, { signal });
  if (response.ok) {
    const result = pendingResponse.safeParse(await response.json().catch(() => null));
    if (result.success) return result.data.data.verifications;
  }
  throw new Error("Couldn't load the applications.");
}

export async function fetchKycDocuments(
  verificationId: string,
  signal?: AbortSignal,
): Promise<KycDocument[]> {
  if (useFixtures) return (await import("./kyc-fixtures")).applicationDocuments(verificationId);

  const response = await apiFetch(`${endpoint}/${encodeURIComponent(verificationId)}/document`, { signal });
  if (response.ok) {
    // Never propagate a parser error containing a document URL.
    const result = documentsResponse.safeParse(await response.json().catch(() => null));
    if (result.success) return result.data.data.documents;
  }
  throw new Error("Couldn't load the documents.");
}

export async function submitKycDecision(decision: KycDecision): Promise<void> {
  const { verificationId, action } = decision;
  if (action === "reject" && !decision.reason.trim()) {
    throw new Error("Enter a rejection note.");
  }
  if (useFixtures) return (await import("./kyc-fixtures")).finishReview(verificationId);
  if (verificationId.startsWith("fixture-")) throw new Error("Invalid verification.");

  const response = await apiFetch(`${endpoint}/${encodeURIComponent(verificationId)}/${action}`, {
    method: "PATCH",
    ...(action === "reject" && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: decision.reason.trim(), resendLink: decision.resendLink }),
    }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      typeof error?.message === "string" && error.message
        ? error.message
        : "Couldn't save the decision. Please try again.",
    );
  }
}
