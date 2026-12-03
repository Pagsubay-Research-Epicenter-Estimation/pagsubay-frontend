"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCurrentUser } from "@/lib/api/services/auth";
import { apiFetch } from "@/lib/api/request";
import { API_BASE_URL } from "../config/api";

export type UserStatus = "Active" | "Pending" | "Suspended";
export type ManagedUserRole = "User" | "Admin";
export type AccountStatus = "Active" | "Suspended";

export type KYCDocument = {
  name: string;
  size: string;
  type: "image" | "pdf";
  url: string;
};

export type ManagedUser = {
  id: string;
  firstName: string;
  lastName: string;
  role: ManagedUserRole;
  jobTitle: string;
  organization: string;
  status: UserStatus;
};

export type UpdateManagedUserPayload = {
  userId: string;
  role: ManagedUserRole;
  status: AccountStatus;
};

async function fetchUsers(): Promise<ManagedUser[]> {
  const response = await apiFetch(`${API_BASE_URL}/users`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to fetch users");
  }

  const result = await response.json();
  return result.data.users;
}

async function fetchManagedUser(userId: string): Promise<ManagedUser> {
  const response = await apiFetch(`${API_BASE_URL}/users/${userId}`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to fetch user");
  }

  const result = await response.json();
  return result.data.user;
}

async function fetchUserDocuments(userId: string): Promise<KYCDocument[]> {
  const response = await apiFetch(`${API_BASE_URL}/users/${userId}/kyc-documents`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to fetch user documents");
  }

  const result = await response.json();
  return result.data.documents;
}

async function updateManagedUser(
  payload: UpdateManagedUserPayload
): Promise<ManagedUser> {
  const response = await apiFetch(`${API_BASE_URL}/users/${payload.userId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      role: payload.role,
      status: payload.status,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to update user");
  }

  const result = await response.json();
  return result.data.user;
}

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

export const useUpdateManagedUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateManagedUser,
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.setQueryData(["managed-user", updatedUser.id], updatedUser);
    },
  });
};
