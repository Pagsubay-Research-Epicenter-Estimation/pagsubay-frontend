import { renderToStaticMarkup } from "react-dom/server";
import AuthBoundary from "../components/layout/auth-boundary";
import { useUser } from "../lib/queries/auth-queries";

jest.mock("../lib/queries/auth-queries", () => ({ useUser: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace: jest.fn() }) }));

const mockedUseUser = useUser as jest.Mock;
const privateContent = <span>Private account content</span>;

function session(overrides: Record<string, unknown>) {
  mockedUseUser.mockReturnValue({ data: null, isPending: false, isError: false, refetch: jest.fn(), ...overrides });
}

describe("protected content rendering", () => {
  it("does not render protected children before session restoration", () => {
    session({ isPending: true });
    const html = renderToStaticMarkup(<AuthBoundary minimumRole="USER">{privateContent}</AuthBoundary>);
    expect(html).not.toContain("Private account content");
    expect(html).toContain("Checking session");
  });

  it("does not render protected children when signed out", () => {
    session({});
    expect(renderToStaticMarkup(<AuthBoundary minimumRole="USER">{privateContent}</AuthBoundary>))
      .not.toContain("Private account content");
  });

  it("does not render admin children for an ordinary user", () => {
    session({ data: { role: "USER" } });
    expect(renderToStaticMarkup(<AuthBoundary minimumRole="ADMIN">{privateContent}</AuthBoundary>))
      .not.toContain("Private account content");
  });

  it("allows a superadmin into the admin area", () => {
    session({ data: { role: "SUPER_ADMIN" } });
    expect(renderToStaticMarkup(<AuthBoundary minimumRole="ADMIN">{privateContent}</AuthBoundary>))
      .toContain("Private account content");
  });

  it("hides even cached private content if session verification fails", () => {
    session({ data: { role: "USER" }, isError: true });
    const html = renderToStaticMarkup(<AuthBoundary minimumRole="USER">{privateContent}</AuthBoundary>);
    expect(html).not.toContain("Private account content");
    expect(html).toContain("Try again");
  });

  it("renders the login form for a signed-out session", () => {
    session({});
    expect(renderToStaticMarkup(<AuthBoundary>Login form</AuthBoundary>)).toContain("Login form");
  });

  it("hides the login form for an authenticated session", () => {
    session({ data: { role: "USER" } });
    expect(renderToStaticMarkup(<AuthBoundary>Login form</AuthBoundary>)).not.toContain("Login form");
  });
});
