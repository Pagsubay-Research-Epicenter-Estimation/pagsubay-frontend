import { InvalidInvitationError } from "@/lib/auth/invitation-error";
import { canAccess, getHomeRoute } from "../lib/auth/access";
import type { Role } from "../lib/types/auth";
import { fetchCurrentUser, login, logout, validateSignUp } from "../lib/services/auth-service";

const roles: Role[] = ["USER", "ADMIN", "SUPER_ADMIN"];

describe("role access", () => {
  it.each(roles.flatMap((role) => roles.map((requiredRole) => ({
    role, requiredRole, allowed: role === requiredRole,
  }))))("$role access to $requiredRole is $allowed", ({ role, requiredRole, allowed }) => {
    expect(canAccess(role, requiredRole)).toBe(allowed);
  });

  it("does not authorize unknown roles", () => {
    expect(canAccess("UNKNOWN" as Role, "USER")).toBe(false);
  });

  it.each([["USER", "/user"], ["ADMIN", "/admin"], ["SUPER_ADMIN", "/super-admin"]])(
    "sends %s to %s", (role, route) => expect(getHomeRoute(role as Role)).toBe(route),
  );
});

describe("cookie session API", () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();
  beforeEach(() => { global.fetch = fetchMock; fetchMock.mockReset(); });
  afterAll(() => { global.fetch = originalFetch; });

  it("restores a session using cookies without caching the response", async () => {
    const user = { id: "u1", role: "USER", firstName: "A", lastName: "B", email: "a@test.com" };
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Current user retrieved successfully", data: user })));
    const signal = new AbortController().signal;
    expect(await fetchCurrentUser(signal)).toEqual(user);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/auth/me"), expect.objectContaining({
      credentials: "include", cache: "no-store", signal,
    }));
  });

  it.each([{}, { data: null }, { data: { id: "u1", role: "UNKNOWN" } }, { data: { user: { id: "u1", role: "USER" } } }])(
    "rejects malformed current-user responses instead of returning undefined",
    async (body) => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify(body)));
      await expect(fetchCurrentUser()).rejects.toThrow("Invalid current-user response.");
    },
  );

  it("treats an expired or suspended session as signed out", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));
    expect(await fetchCurrentUser()).toBeNull();
  });

  it("does not mistake a server outage for an unauthenticated session", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 503 }));
    await expect(fetchCurrentUser()).rejects.toThrow("Unable to verify your session");
  });

  it("reports invalid login credentials", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Invalid credentials" }), { status: 401 }));
    await expect(login({ email: "a@test.com", password: "password" })).rejects.toThrow("Invalid credentials");
  });

  it("logs out through NestJS with the cookie", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Logged out" })));
    await logout();
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/auth/logout"), expect.objectContaining({
      method: "POST", credentials: "include",
    }));
  });

  it("reports failed logout instead of pretending the cookie was cleared", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
    await expect(logout()).rejects.toThrow("Logout failed");
  });
});

describe("invitation validation failures", () => {
  const originalFetch = global.fetch;
  afterEach(() => { global.fetch = originalFetch; });

  it.each([400, 401, 403])("classifies a rejected invitation (%s)", async (status) => {
    global.fetch = jest.fn().mockResolvedValue(new Response(null, { status }));
    await expect(validateSignUp("invalid")).rejects.toBeInstanceOf(InvalidInvitationError);
  });

  it.each([429, 500, 503])("keeps temporary validation failures retryable (%s)", async (status) => {
    global.fetch = jest.fn().mockResolvedValue(new Response(null, { status }));
    await expect(validateSignUp("invitation")).rejects.not.toBeInstanceOf(InvalidInvitationError);
  });
});
