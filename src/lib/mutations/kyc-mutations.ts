"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { pendingKycKey } from "@/lib/queries/kyc-queries";
import { submitKycDecision } from "@/lib/services/kyc-service";
import type { KycApplicant } from "@/lib/types/kyc";

export function useKycDecision() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: submitKycDecision,
    retry: false,
    gcTime: 0,
    onSuccess: (_, { verificationId }) => {
      client.setQueryData<KycApplicant[]>(pendingKycKey, (rows) =>
        rows?.filter((row) => row.verificationId !== verificationId),
      );
      void client.invalidateQueries({ queryKey: pendingKycKey });
      void client.invalidateQueries({ queryKey: ["users"] });
    },
  });
}
