import { API_BASE_URL } from "@/lib/config/api";
import type {
  CurrentUser,
  KYCDocument,
  ManagedUser,
  UpdateManagedUserPayload,
} from "@/lib/types/user";

export async function fetchUser(): Promise<CurrentUser> {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Not authenticated");
  }

  const result = await response.json();
  return result.data.user;
}

export async function fetchUsers(): Promise<ManagedUser[]> {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to fetch users");
  }

  const result = await response.json();
  return result.data.users;
}

export async function fetchManagedUser(userId: string): Promise<ManagedUser> {
  const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to fetch user");
  }

  const result = await response.json();
  return result.data.user;
}

export async function fetchUserDocuments(userId: string): Promise<KYCDocument[]> {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/kyc-documents`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Unable to fetch user documents");
  }

  const result = await response.json();
  return result.data.documents;
}

export async function updateManagedUser(
  payload: UpdateManagedUserPayload
): Promise<ManagedUser> {
  const response = await fetch(`${API_BASE_URL}/users/${payload.userId}`, {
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
