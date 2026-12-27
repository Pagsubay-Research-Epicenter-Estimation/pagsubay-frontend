import { useEffect } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { redirect, useRouter } from "next/navigation";
import RegistrationPage from "../app/(auth)/registration/page";
import RegistrationClient from "../app/(auth)/registration/registration-client";
import { useSignupInvitation } from "@/lib/queries/auth-queries";
import { InvalidInvitationError } from "@/lib/auth/invitation-error";

jest.mock("react", () => ({ ...jest.requireActual("react"), useEffect: jest.fn() }));
jest.mock("next/navigation", () => ({ redirect: jest.fn(), useRouter: jest.fn() }));
jest.mock("@/lib/queries/auth-queries", () => ({ useSignupInvitation: jest.fn() }));
jest.mock("@/lib/mutations/auth-mutations", () => ({
  useRegistration: () => ({ mutateAsync: jest.fn(), isPending: false }),
}));
jest.mock("@/components/shared/dropbox", () => () => null);
jest.mock("next/image", () => () => null);
jest.mock("next/link", () => function Link({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href}>{children}</a>;
});

const replace = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(redirect).mockImplementation(() => { throw new Error("redirect"); });
  jest.mocked(useRouter).mockReturnValue({
    replace, push: jest.fn(), back: jest.fn(), forward: jest.fn(),
    refresh: jest.fn(), prefetch: jest.fn(),
  });
});

it.each([undefined, "", "   ", ["one", "two"]])(
  "redirects missing, blank, or ambiguous tokens on the server: %s", async (token) => {
    await expect(RegistrationPage({ searchParams: Promise.resolve({ token }) })).rejects.toThrow("redirect");
    expect(redirect).toHaveBeenCalledWith("/login");
  },
);

it("passes a supplied invitation to the client for verification", async () => {
  const page = await RegistrationPage({ searchParams: Promise.resolve({ token: "invitation" }) });
  expect(page.props.invitationToken).toBe("invitation");
  expect(redirect).not.toHaveBeenCalled();
});

function renderInvitation(overrides: Record<string, unknown>) {
  (useSignupInvitation as jest.Mock).mockReturnValue({
    isPending: false, isSuccess: false, isError: false,
    data: undefined, error: null, refetch: jest.fn(), ...overrides,
  });
  const html = renderToStaticMarkup(<RegistrationClient invitationToken="invitation" />);
  for (const [effect] of jest.mocked(useEffect).mock.calls) effect();
  return html;
}

it("hides the form while verification is pending", () => {
  expect(renderInvitation({ isPending: true })).not.toContain("<form");
  expect(replace).not.toHaveBeenCalled();
});

it("shows the invalid-invitation screen for an invalid or expired link, without the form", () => {
  const html = renderInvitation({ isError: true, error: new InvalidInvitationError() });
  expect(html).not.toContain("<form");
  expect(html).toContain("This invitation link can&#x27;t be used");
  expect(html).toContain('href="/login"');
  expect(replace).not.toHaveBeenCalled();
});

it.each([{ data: { valid: false } }, {}])("rejects unverified successful responses: %s", (data) => {
  const html = renderInvitation({ isSuccess: true, data });
  expect(html).not.toContain("<form");
  expect(html).toContain("This invitation link can&#x27;t be used");
});

it("shows a retry screen on a temporary failure, even with cached invitation data", () => {
  const html = renderInvitation({
    isError: true, error: new Error("Network error"),
    data: { data: { valid: true, email: "invited@example.com" } },
  });
  expect(html).not.toContain("<form");
  expect(html).toContain("Try again");
  expect(replace).not.toHaveBeenCalled();
});

it("shows the form only after successful validation", () => {
  const html = renderInvitation({ isSuccess: true, data: { data: { valid: true, email: "invited@example.com" } } });
  expect(html).toContain("<form");
  expect(html).toContain("invited@example.com");
  expect(replace).not.toHaveBeenCalled();
});
