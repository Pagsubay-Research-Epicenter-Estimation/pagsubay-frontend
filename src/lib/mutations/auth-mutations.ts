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

export function useRegistration() {
  return useMutation({
    retry: false,
    mutationFn: async ({ files, ...payload }: RegistrationPayload) => {
      const documents = [];
      for (const file of files) {
        documents.push(await uploadVerificationDocument(payload.token, file));
      }
      return completeSignUp({ ...payload, documents });
    },
  });
}
