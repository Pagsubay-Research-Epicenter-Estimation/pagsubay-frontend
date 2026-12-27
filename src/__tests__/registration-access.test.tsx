import { useEffect } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { redirect, useRouter } from "next/navigation";
import RegistrationPage from "../app/(auth)/registration/page";
import RegistrationClient from "../app/(auth)/registration/registration-client";
import { useSignupInvitation } from "@/lib/queries/auth-queries";
import { InvalidInvitationError } from "@/lib/auth/invitation-error";
import { useDocumentUploads } from "@/lib/mutations/use-document-uploads";
import { fileKey } from "@/lib/uploads/document-uploads";
import { validateRegistration } from "../app/(auth)/registration/validate-registration";

jest.mock("react", () => ({ ...jest.requireActual("react"), useEffect: jest.fn() }));
jest.mock("next/navigation", () => ({ redirect: jest.fn(), useRouter: jest.fn() }));
jest.mock("@/lib/queries/auth-queries", () => ({ useSignupInvitation: jest.fn() }));
jest.mock("@/lib/mutations/use-document-uploads", () => ({
  useDocumentUploads: jest.fn(() => ({ statuses: {}, setStatus: jest.fn(), keepOnly: jest.fn() })),
}));
jest.mock("@/lib/mutations/auth-mutations", () => ({
  useRegistration: () => ({ mutateAsync: jest.fn(), isPending: false }),
}));
// Records the props the form gives the file picker; the real one is tested below.
const mockDropboxProps: Record<string, unknown>[] = [];
jest.mock("@/components/shared/dropbox", () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => { mockDropboxProps.push(props); return null; },
}));
jest.mock("next/image", () => () => null);
jest.mock("next/link", () => function Link({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href}>{children}</a>;
});

const replace = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  mockDropboxProps.length = 0;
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

const validInvitation = { isSuccess: true, data: { data: { valid: true, email: "invited@example.com" } } };

describe("supporting documents", () => {
  it("accepts PDF, JPG and PNG, at most 5 files of 5 MB", () => {
    renderInvitation(validInvitation);
    expect(mockDropboxProps.at(-1)).toMatchObject({
      accept: ".pdf,.jpg,.jpeg,.png",
      maxSizeMB: 5,
      maxFiles: 5,
      multiple: true,
    });
  });

  it("names the button Register and starts with passwords hidden", () => {
    const html = renderInvitation(validInvitation);
    expect(html).toContain("Create an account");
    expect(html).toContain(">Register</button>");
    expect(html.match(/type="password"/g)).toHaveLength(2);
  });
});

// Made-up files only: KYC documents are personal data.
const fakeFile = (name: string, type: string) =>
  new File(["fake contents"], name, { type, lastModified: 1 });

describe("file types", () => {
  const { acceptsFile } = jest.requireActual("@/components/shared/dropbox") as typeof import("@/components/shared/dropbox");
  const accept = ".pdf,.jpg,.jpeg,.png";

  it.each([
    ["scan.pdf", "application/pdf"],
    ["id-front.JPG", "image/jpeg"],
    ["id-back.jpeg", "image/jpeg"],
    ["id-photo.png", "image/png"],
    ["no-type.png", ""],
  ])("accepts %s", (name, type) => {
    expect(acceptsFile(fakeFile(name, type), accept)).toBe(true);
  });

  it.each([
    ["form.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    ["sheet.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
    ["photo.heic", "image/heic"],
    ["renamed.png", "application/x-msdownload"],
  ])("rejects %s", (name, type) => {
    expect(acceptsFile(fakeFile(name, type), accept)).toBe(false);
  });
});

describe("the required file and other fields", () => {
  const valid = {
    email: "invited@example.com", firstName: "Test", lastName: "Applicant",
    jobTitle: "Tester", organization: "Example Org",
    password: "Str0ng!pass", confirmPassword: "Str0ng!pass",
    files: [fakeFile("scan.pdf", "application/pdf")],
  };

  it("accepts a complete form", () => {
    expect(validateRegistration(valid)).toEqual({});
  });

  it("requires at least one supporting document", () => {
    expect(validateRegistration({ ...valid, files: [] }).files).toBe("Add at least one supporting document.");
  });

  it("puts each required field's error beside it", () => {
    const errors = validateRegistration({ ...valid, firstName: " ", jobTitle: "" });
    expect(errors).toEqual({ firstName: "First name is required", jobTitle: "Job title is required" });
  });

  it("holds the password to the backend's rules and names what is missing", () => {
    expect(validateRegistration({ ...valid, password: "password1", confirmPassword: "password1" }).password)
      .toBe("Password needs an uppercase letter and a symbol");
    expect(validateRegistration({ ...valid, password: "Ab1!", confirmPassword: "Ab1!" }).password)
      .toBe("Password needs at least 8 characters");
  });

  it("requires the confirmation to match", () => {
    expect(validateRegistration({ ...valid, confirmPassword: "" }).confirmPassword).toBe("Confirm your password");
    expect(validateRegistration({ ...valid, confirmPassword: "Str0ng!pasS" }).confirmPassword).toBe("Passwords do not match");
  });
});

describe("a failed upload", () => {
  const Dropbox = (jest.requireActual("@/components/shared/dropbox") as typeof import("@/components/shared/dropbox")).default;
  const uploaded = fakeFile("id-front.png", "image/png");
  const failed = fakeFile("id-back.jpg", "image/jpeg");
  const uploading = fakeFile("scan.pdf", "application/pdf");
  const statuses = {
    [fileKey(uploaded)]: { state: "uploaded" as const, document: { bucket: "kyc-documents", objectKey: "fake", originalName: "id-front.png", mimeType: "image/png" } },
    [fileKey(failed)]: { state: "failed" as const, message: "Network down" },
    [fileKey(uploading)]: { state: "uploading" as const, progress: 0.42 },
  };
  const html = renderToStaticMarkup(
    <Dropbox files={[uploaded, failed, uploading]} statuses={statuses} onFilesChange={() => {}}
      accept=".pdf,.jpg,.jpeg,.png" multiple maxSizeMB={5} maxFiles={5} />,
  );

  it("shows the size limit and the accepted types", () => {
    expect(html).toContain("Up to 5 PDF, JPG or PNG files, 5 MB each.");
  });

  it("shows why a file failed and keeps its Remove button, beside the files that uploaded", () => {
    expect(html).toContain("Upload failed: Network down");
    expect(html).toContain('aria-label="Remove id-back.jpg"');
    expect(html).toContain("Uploaded");
  });

  it("shows each file's upload progress", () => {
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-valuenow="42"');
    expect(html).toContain("42%");
  });

  it("hands the form's upload statuses to the picker, so Register retries only what failed", () => {
    jest.mocked(useDocumentUploads).mockReturnValueOnce({ statuses, setStatus: jest.fn(), keepOnly: jest.fn() });
    renderInvitation(validInvitation);
    expect(mockDropboxProps.at(-1)?.statuses).toBe(statuses);
  });
});
