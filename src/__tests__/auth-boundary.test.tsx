import { useEffect } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useRouter } from "next/navigation";
import AuthBoundary from "../components/layout/auth-boundary";
import { useUser } from "../lib/queries/auth-queries";
import type { Role } from "../lib/types/auth";

jest.mock("react", () => ({ ...jest.requireActual("react"), useEffect: jest.fn() }));
jest.mock("../lib/queries/auth-queries", () => ({ useUser: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: jest.fn() }));

const replace = jest.fn();
const privateContent = <span>Private account content</span>;
const areas: { role: Role; home: string }[] = [
  { role: "USER", home: "/user" },
  { role: "ADMIN", home: "/admin" },
  { role: "SUPER_ADMIN", home: "/super-admin" },
];

function session(overrides: Record<string, unknown> = {}) {
  (useUser as jest.Mock).mockReturnValue({
    data: null, isPending: false, isError: false, refetch: jest.fn(), ...overrides,
  });
}

// Server rendering checks content visibility; flush the mocked effect separately
// to check the navigation requested after the component renders on the client.
function renderBoundary(requiredRole?: Role) {
  const html = renderToStaticMarkup(
    <AuthBoundary requiredRole={requiredRole}>{privateContent}</AuthBoundary>,
  );
  for (const [effect] of jest.mocked(useEffect).mock.calls) effect();
  return html;
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useRouter).mockReturnValue({
    replace, push: jest.fn(), back: jest.fn(), forward: jest.fn(),
    refresh: jest.fn(), prefetch: jest.fn(),
  });
});

describe("role-specific route boundaries", () => {
  it.each(areas.flatMap(({ role, home }) => areas.map(({ role: requiredRole }) => ({
    role, home, requiredRole,
  }))))("checks $role visiting $requiredRole pages", ({ role, home, requiredRole }) => {
    session({ data: { role } });
    const html = renderBoundary(requiredRole);
    if (role === requiredRole) {
      expect(html).toContain("Private account content");
      expect(replace).not.toHaveBeenCalled();
    } else {
      expect(html).not.toContain("Private account content");
      expect(replace).toHaveBeenCalledWith(home);
    }
  });

  it("waits for session restoration before redirecting or showing content", () => {
    session({ isPending: true });
    const html = renderBoundary("USER");
    expect(html).not.toContain("Private account content");
    expect(html).toContain("Checking session");
    expect(replace).not.toHaveBeenCalled();
  });

  it.each(areas)("redirects signed-out visitors from $role pages to login", ({ role }) => {
    session();
    expect(renderBoundary(role)).not.toContain("Private account content");
    expect(replace).toHaveBeenCalledWith("/login");
  });

  it("shows a retry screen without redirecting if session verification fails", () => {
    session({ data: { role: "USER" }, isError: true });
    const html = renderBoundary("USER");
    expect(html).not.toContain("Private account content");
    expect(html).toContain("Try again");
    expect(replace).not.toHaveBeenCalled();
  });

  it("allows signed-out visitors to see the login page", () => {
    session();
    expect(renderBoundary()).toContain("Private account content");
    expect(replace).not.toHaveBeenCalled();
  });

  it.each(areas)("redirects $role from login to $home", ({ role, home }) => {
    session({ data: { role } });
    expect(renderBoundary()).not.toContain("Private account content");
    expect(replace).toHaveBeenCalledWith(home);
  });
});
