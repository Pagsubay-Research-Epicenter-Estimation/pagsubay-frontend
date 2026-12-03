import { InvalidInvitationError } from "@/lib/auth/invitation-error";
import { API_BASE_URL } from "@/lib/config/api";
import type {
  CurrentUser,
  LoginPayload,
  LoginResponse,
  ValidateSignupResponse,
  VerificationDocument,
  CompleteSignupPayload,
  RequestSignUpPayload,
} from "@/lib/types/auth";
import { apiFetch } from "@/lib/request";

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
  signal?: AbortSignal,
): Promise<ValidateSignupResponse> => {
  const response = await apiFetch(
    `${API_BASE_URL}/auth/signup/validate?token=${encodeURIComponent(token)}`,
    { signal },
  );

  if (!response.ok) {
    let errorBody: ApiError | null = null;
    try {
      errorBody = (await response.json()) as ApiError;
    } catch {
      errorBody = null;
    }
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new InvalidInvitationError(errorBody?.message ? parseErrorMessage(errorBody) : undefined);
    }
    throw new Error("Unable to verify your invitation. Please try again.");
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
  if (!result?.data?.id || !["USER", "ADMIN", "SUPER_ADMIN"].includes(result.data.role)) {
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
