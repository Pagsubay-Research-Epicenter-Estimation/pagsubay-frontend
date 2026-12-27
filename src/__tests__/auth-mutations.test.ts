import { QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLogin, useLogout, useRegistration } from "@/lib/mutations/auth-mutations";
import { completeSignUp, uploadVerificationDocument } from "@/lib/services/auth-service";
import { useUserManagementStore } from "@/stores/useUserManagementStore";

jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useMutation: jest.fn((options) => options),
  useQueryClient: jest.fn(),
}));
jest.mock("@/lib/services/auth-service", () => ({
  login: jest.fn(), logout: jest.fn(), requestSignUp: jest.fn(),
  completeSignUp: jest.fn(), uploadVerificationDocument: jest.fn(),
}));

const mutationOptions = () => jest.mocked(useMutation).mock.calls.at(-1)![0]!;

describe("auth mutation session cleanup", () => {
  let client: QueryClient;
  beforeEach(() => {
    jest.clearAllMocks();
    client = new QueryClient();
    jest.mocked(useQueryClient).mockReturnValue(client);
    client.setQueryData(["users"], [{ id: "previous-account" }]);
    useUserManagementStore.setState({ previousRole: "Admin" });
  });
  afterEach(() => { client.clear(); useUserManagementStore.getState().reset(); });

  it("replaces the session and removes previous account data on login", async () => {
    useLogin();
    const user = { id: "new-account", role: "USER" };
    const options = mutationOptions();
    await options.onSuccess!({ data: { user } }, undefined, undefined, {} as never);
    expect(client.getQueryData(["user"])).toEqual(user);
    expect(client.getQueryData(["users"])).toBeUndefined();
    expect(useUserManagementStore.getState().previousRole).toBeNull();
    expect(options.retry).toBe(false);
  });

  it("clears the session only after logout succeeds", async () => {
    client.setQueryData(["user"], { id: "previous-account" });
    useLogout();
    expect(client.getQueryData(["user"])).toEqual({ id: "previous-account" });
    const options = mutationOptions();
    await options.onSuccess!(undefined, undefined, undefined, {} as never);
    expect(client.getQueryData(["user"])).toBeNull();
    expect(client.getQueryData(["users"])).toBeUndefined();
    expect(useUserManagementStore.getState().previousRole).toBeNull();
    expect(options.retry).toBe(false);
  });

  it("does not complete registration or retry automatically after upload failure", async () => {
    jest.mocked(uploadVerificationDocument).mockRejectedValue(new Error("Upload failed"));
    useRegistration();
    const options = mutationOptions();
    const variables = {
      token: "invitation", firstName: "Test", lastName: "Applicant", jobTitle: "Tester",
      organization: "Example Org", password: "Aa1!aaaa", files: [new File(["x"], "fake.pdf")],
      statuses: {}, onStatus: jest.fn(),
    };
    await expect(options.mutationFn!(variables, {} as never)).rejects.toThrow("1 file didn't upload");
    expect(completeSignUp).not.toHaveBeenCalled();
    expect(options.retry).toBe(false);
  });

  it("completes with the documents already uploaded, without sending them again", async () => {
    const pdf = new File(["x"], "fake.pdf", { lastModified: 1 });
    const document = { bucket: "kyc-documents", objectKey: "fake", originalName: "fake.pdf", mimeType: "application/pdf" };
    jest.mocked(completeSignUp).mockResolvedValue({ ok: true });
    useRegistration();
    const options = mutationOptions();
    const onPhase = jest.fn();
    await options.mutationFn!({
      token: "invitation", firstName: "Test", lastName: "Applicant", jobTitle: "Tester",
      organization: "Example Org", password: "Aa1!aaaa", files: [pdf],
      statuses: { [`fake.pdf:${pdf.size}:1`]: { state: "uploaded", document } },
      onStatus: jest.fn(), onPhase,
    }, {} as never);
    expect(uploadVerificationDocument).not.toHaveBeenCalled();
    expect(completeSignUp).toHaveBeenCalledWith(expect.objectContaining({ documents: [document] }));
    expect(onPhase).toHaveBeenLastCalledWith({ step: "completing" });
  });
});
