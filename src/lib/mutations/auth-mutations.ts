"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  login,
  logout,
  requestSignUp,
  completeSignUp,
  uploadVerificationDocument,
} from "@/lib/services/auth-service";
import type { RegistrationPayload } from "@/lib/types/auth";
import {
  uploadMissing,
  type RegistrationPhase,
  type UploadStatus,
  type UploadStatuses,
} from "@/lib/uploads/document-uploads";
import { useUserManagementStore } from "@/stores/useUserManagementStore";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    retry: false,
    onSuccess: async (result) => {
      await queryClient.cancelQueries();
      queryClient.clear();
      useUserManagementStore.getState().reset();
      queryClient.setQueryData(["user"], result.data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    retry: false,
    onSuccess: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      useUserManagementStore.getState().reset();
      queryClient.setQueryData(["user"], null);
    },
  });
}

export function useRequestSignUp() {
  return useMutation({ mutationFn: requestSignUp, retry: false });
}

type RegistrationVariables = RegistrationPayload & {
  /** Earlier attempts' statuses, from useDocumentUploads. */
  statuses: UploadStatuses;
  onStatus: (key: string, status: UploadStatus) => void;
  onPhase?: (phase: RegistrationPhase) => void;
};

/**
 * Uploads the files the backend doesn't hold yet, then completes sign-up.
 * A retry sends only what failed: uploaded files are reused, and when every
 * file uploaded only the completion is tried again.
 */
export function useRegistration() {
  return useMutation({
    retry: false,
    mutationFn: async ({ files, statuses, onStatus, onPhase, ...payload }: RegistrationVariables) => {
      const documents = await uploadMissing({
        files,
        statuses,
        onStatus,
        onPhase,
        upload: (file, onProgress) =>
          uploadVerificationDocument(payload.token, file, onProgress),
      });
      onPhase?.({ step: "completing" });
      return completeSignUp({ ...payload, documents });
    },
  });
}
