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
import { RateLimitedError } from "@/lib/uploads/document-uploads";

type ApiError = {
  message?: string | string[];
};

const parseErrorMessage = (error: ApiError | null, fallback: string) => {
  if (!error?.message) return fallback;
  if (Array.isArray(error.message)) return error.message.join(" ");
  return error.message;
};

/** The error body the API sent, or null when it sent none or no JSON. */
const readError = (response: Response): Promise<ApiError | null> =>
  response.json().catch(() => null);

/** Throws the API's own message for a failed response, or the fallback. */
async function throwIfFailed(response: Response, fallback: string) {
  if (!response.ok) throw new Error(parseErrorMessage(await readError(response), fallback));
}

export const login = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  await throwIfFailed(response, "Login failed. Please try again.");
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
    const errorBody = await readError(response);
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new InvalidInvitationError(errorBody?.message ? parseErrorMessage(errorBody, "") : undefined);
    }
    throw new Error("Unable to verify your invitation. Please try again.");
  }

  return (await response.json()) as ValidateSignupResponse;
};

/**
 * The backend's messages for a sign-up link that has expired or been used.
 * It sends no error code for these, so the text is matched.
 */
const EXPIRED_INVITATION =
  /invalid or expired (signup token|link)|link has (already been used|expired)/i;

/** An expired-invitation error for an expired link's 400, otherwise null. */
function invitationErrorFor(status: number, error: ApiError | null) {
  if (status !== 400) return null;
  const message = parseErrorMessage(error, "");
  return EXPIRED_INVITATION.test(message) ? new InvalidInvitationError(message) : null;
}

/**
 * Uploads one supporting document. It uses XMLHttpRequest because fetch can't
 * report upload progress. The endpoint needs no session, so apiFetch's
 * session refresh doesn't apply.
 */
export const uploadVerificationDocument = (
  token: string,
  file: File,
  onProgress?: (fraction: number) => void,
): Promise<VerificationDocument> =>
  new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append("token", token);
    formData.append("file", file);

    const request = new XMLHttpRequest();
    request.open("POST", `${API_BASE_URL}/verification/signup/documents/upload`);
    request.withCredentials = true;
    request.responseType = "json";

    request.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) onProgress?.(event.loaded / event.total);
    };
    request.onerror = () =>
      reject(new Error("Couldn't reach the server. Check your connection, then try again."));
    request.ontimeout = request.onerror;
    request.onabort = () => reject(new Error("The upload was cancelled."));
    request.onload = () => {
      const body = request.response as ({ data?: VerificationDocument } & ApiError) | null;
      if (request.status >= 200 && request.status < 300 && body?.data) {
        onProgress?.(1);
        resolve(body.data);
        return;
      }
      if (request.status === 429) {
        reject(new RateLimitedError());
        return;
      }
      reject(
        invitationErrorFor(request.status, body) ??
          new Error(parseErrorMessage(body, "Couldn't upload the document. Please try again.")),
      );
    };

    request.send(formData);
  });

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
    const error = await readError(response);
    throw (
      invitationErrorFor(response.status, error) ??
      new Error(parseErrorMessage(error, "Couldn't finish signing up. Please try again."))
    );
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

  await throwIfFailed(response, "Couldn't send the invitation. Please try again.");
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
