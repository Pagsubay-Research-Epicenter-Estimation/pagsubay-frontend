"use client";

import { useQuery } from "@tanstack/react-query";
import {
  fetchUser,
  fetchUsers,
  fetchManagedUser,
  fetchUserDocuments,
} from "@/lib/services/user-service";

export const useUser = () => {
  return useQuery({
    queryKey: ["user"],
    queryFn: fetchUser,
    retry: false,
  });
};

export const useUsers = () => {
  return useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });
};

export const useManagedUser = (userId: string | null) => {
  return useQuery({
    queryKey: ["managed-user", userId],
    queryFn: () => fetchManagedUser(userId!),
    enabled: !!userId,
  });
};

export const useUserDocuments = (userId: string | null) => {
  return useQuery({
    queryKey: ["user-documents", userId],
    queryFn: () => fetchUserDocuments(userId!),
    enabled: !!userId,
  });
};
