import { API_BASE_URL } from "@/lib/config/api";

let refreshInFlight: Promise<boolean> | null = null;
let sessionGeneration = 0;

const cookieFetch = (path: string, init?: RequestInit) =>
  fetch(path, { ...init, credentials: "include", cache: "no-store" });

async function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    const refresh = async () => {
      // Another tab may have rotated the cookie while we waited for the lock.
      const current = await cookieFetch(`${API_BASE_URL}/auth/me`);
      if (current.ok) return true;
      if (current.status !== 401) {
        throw new Error("Unable to verify your session. Please try again.");
      }
      const response = await cookieFetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
      });
      if (response.status === 401) return false;
      if (!response.ok) {
        throw new Error("Unable to refresh your session. Please try again.");
      }
      return true;
    };
    refreshInFlight = (typeof navigator !== "undefined" && navigator.locks
      ? navigator.locks.request("pagsubay-session", refresh)
      : refresh())
      .then((refreshed) => {
        if (refreshed) sessionGeneration++;
        return refreshed;
      })
      .finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}

// Authenticated endpoints only: retry once after renewing the HttpOnly cookies.
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const generation = sessionGeneration;
  let response = await cookieFetch(path, init);
  const url = new URL(path, API_BASE_URL);
  const canRefresh = url.origin === new URL(API_BASE_URL).origin && ![
    "/auth/login",
    "/auth/logout",
    "/auth/refresh",
    "/auth/signup/validate",
    "/auth/signup/complete",
    "/verification/signup/documents/upload",
  ].includes(url.pathname);
  if (response.status === 401 && canRefresh) {
    const refreshed = generation !== sessionGeneration || await refreshSession();
    init?.signal?.throwIfAborted();
    if (refreshed) response = await cookieFetch(path, init);
  }
  if (response.status === 401 && canRefresh && typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:unauthorized"));
  }
  return response;
}
