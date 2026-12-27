"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchKycDocuments, fetchPendingVerifications } from "@/lib/services/kyc-service";

export const pendingKycKey = ["kyc", "pending"] as const;

export function usePendingVerifications() {
  return useQuery({
    queryKey: pendingKycKey,
    queryFn: ({ signal }) => fetchPendingVerifications(signal),
    retry: false,
    staleTime: 0,
  });
}

export function useKycDocuments(verificationId: string) {
  return useQuery({
    queryKey: ["kyc", "documents", verificationId],
    queryFn: ({ signal }) => fetchKycDocuments(verificationId, signal),
    // Signed links live only while the review is mounted. Reopen to get fresh links.
    gcTime: 0,
    staleTime: 0,
    retry: false,
  });
}
