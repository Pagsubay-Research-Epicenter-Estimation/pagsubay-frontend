"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCurrentUser, validateSignUp } from "@/lib/services/auth-service";

export const useUser = () => {
  return useQuery({
    queryKey: ["user"],
    queryFn: ({ signal }) => fetchCurrentUser(signal),
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
    refetchInterval: 30_000,
  });
};

export function useSignupInvitation(token: string) {
  return useQuery({
    queryKey: ["signup-invitation", token],
    queryFn: ({ signal }) => validateSignUp(token, signal),
    enabled: !!token,
    retry: false,
    staleTime: 0,
  });
}
