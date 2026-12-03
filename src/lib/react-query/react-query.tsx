"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useUserManagementStore } from "@/stores/useUserManagementStore";

export const ReactQueryClientProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 3,
            refetchOnWindowFocus: false,
            gcTime: 5 * 60 * 1000,
          },
          mutations: {
            retry: 1,
          },
        },
      }),
  );
  useEffect(() => {
    const clearSession = () => {
      // Cancel private requests before removing data from the previous account.
      void queryClient.cancelQueries({ predicate: (query) => query.queryKey[0] !== "user" });
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "user" });
      queryClient.getMutationCache().clear();
      queryClient.setQueryData(["user"], null);
      useUserManagementStore.getState().reset();
    };
    window.addEventListener("auth:unauthorized", clearSession);
    return () => window.removeEventListener("auth:unauthorized", clearSession);
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* <ReactQueryDevtools initialIsOpen={false} /> */}
    </QueryClientProvider>
  );
};
