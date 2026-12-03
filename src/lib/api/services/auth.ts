import { API_BASE_URL } from "../../config/api";
import type { CurrentUser } from "@/lib/auth/access";
import { apiFetch } from "../request";

export type LoginPayload = {
  email: string;
  password: string;
  rememberMe?: boolean;
};

export type ValidateSignupResponse = {
  message: string;
  data: {
    valid: boolean;
    email: string;
  };
};

export type VerificationDocument = {
  bucket: string;
  objectKey: string;
  originalName: string;
  mimeType: string;
};

export type CompleteSignupPayload = {
  token: string;
  firstName: string;
  lastName: string;
  password: string;
  jobTitle: string;
  organization: string;
  documents: VerificationDocument[];
};

type LoginResponse = {
  message: string;
  data: {
    user: CurrentUser;
  };
};

type ApiError = {
  message?: string | string[];
};

const parseErrorMessage = (error: ApiError | null) => {
  if (!error?.message) return "Login failed. Please try again.";
  if (Array.isArray(error.message)) return error.message.join(" ");
  return error.message;
};

export const login = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorBody: ApiError | null = null;
    try {
      errorBody = (await response.json()) as ApiError;
    } catch {
      errorBody = null;
    }
    throw new Error(parseErrorMessage(errorBody));
  }

  return (await response.json()) as LoginResponse;
};

export const validateSignUp = async (
  token: string,
): Promise<ValidateSignupResponse> => {
  const response = await apiFetch(
    `${API_BASE_URL}/auth/signup/validate?token=${encodeURIComponent(token)}`,
  );

  if (!response.ok) {
    let errorBody: ApiError | null = null;
    try {
      errorBody = (await response.json()) as ApiError;
    } catch {
      errorBody = null;
    }
    throw new Error(parseErrorMessage(errorBody));
  }

  return (await response.json()) as ValidateSignupResponse;
};

export const uploadVerificationDocument = async (
  token: string,
  file: File,
): Promise<VerificationDocument> => {
  const formData = new FormData();
  formData.append("token", token);
  formData.append("file", file);

  const response = await apiFetch(
    `${API_BASE_URL}/verification/signup/documents/upload`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
    },
  );

  if (!response.ok) {
    let errorBody: ApiError | null = null;
    try {
      errorBody = (await response.json()) as ApiError;
    } catch {
      errorBody = null;
    }
    throw new Error(parseErrorMessage(errorBody));
  }

  const result = (await response.json()) as {
    data: VerificationDocument;
  };

  return result.data;
};

export const completeSignUp = async (payload: CompleteSignupPayload) => {
  const response = await apiFetch(`${API_BASE_URL}/auth/signup/complete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorBody: ApiError | null = null;
    try {
      errorBody = (await response.json()) as ApiError;
    } catch {
      errorBody = null;
    }
    throw new Error(parseErrorMessage(errorBody));
  }

  return response.json();
};
export type RequestSignUpPayload = {
  email: string;
  role: "USER" | "ADMIN";
};

export const requestSignUp = async (
  payload: RequestSignUpPayload,
): Promise<{ message: string }> => {
  const response = await apiFetch(`${API_BASE_URL}/auth/signup/request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorBody: ApiError | null = null;
    try {
      errorBody = (await response.json()) as ApiError;
    } catch {
      errorBody = null;
    }
    throw new Error(parseErrorMessage(errorBody));
  }

  return response.json();
};

export async function fetchCurrentUser(
  signal?: AbortSignal,
): Promise<CurrentUser | null> {
  const response = await apiFetch(`${API_BASE_URL}/auth/me`, { signal });
  if (response.status === 401) return null;
  if (!response.ok)
    throw new Error("Unable to verify your session. Please try again.");
  const result = await response.json();
  if (!result?.data?.id || !result.data.role) {
    throw new Error("Invalid current-user response.");
  }
  return result.data;
}

export async function logout(): Promise<void> {
  const response = await apiFetch(`${API_BASE_URL}/auth/logout`, {
    method: "POST",
  });
  if (!response.ok) throw new Error("Logout failed. Please try again.");
}
