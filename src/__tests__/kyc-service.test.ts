import { QueryClient, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/request";
import { useKycDecision } from "@/lib/mutations/kyc-mutations";
import { pendingKycKey } from "@/lib/queries/kyc-queries";
import { fetchKycDocuments, fetchPendingVerifications, submitKycDecision } from "@/lib/services/kyc-service";
import type { KycDecision } from "@/lib/types/kyc";

jest.mock("@/lib/request", () => ({ apiFetch: jest.fn() }));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useMutation: jest.fn(),
  useQueryClient: jest.fn(),
}));

const request = jest.mocked(apiFetch);
const verificationId = "verification-42";
const approve = { action: "approve", verificationId } satisfies KycDecision;
const reject = {
  action: "reject", verificationId, reason: "  Please provide a clearer copy.  ", resendLink: true,
} satisfies KycDecision;

beforeEach(() => jest.clearAllMocks());

describe("KYC read contracts", () => {
  it("uses verification IDs and accepts missing profile fields", async () => {
    const row = { verificationId, firstName: "Test", lastName: "Applicant", email: "test@example.test" };
    request.mockResolvedValueOnce(Response.json({ data: { verifications: [row] } }));
    await expect(fetchPendingVerifications()).resolves.toEqual([row]);
    const file = { name: "fake.jpg", mimeType: "image/jpeg", size: 250, url: "https://example.test/file" };
    request.mockResolvedValueOnce(Response.json({ data: { documents: [file] } }));
    await expect(fetchKycDocuments(verificationId)).resolves.toEqual([file]);
    expect(request).toHaveBeenLastCalledWith(
      expect.stringContaining("/admin/verifications/verification-42/document"), expect.anything(),
    );
  });

  it("treats an empty response or unsafe URL as a load error", async () => {
    request.mockResolvedValueOnce(new Response(null, { status: 204 }));
    await expect(fetchKycDocuments(verificationId)).rejects.toThrow("Couldn't load the documents.");
    request.mockResolvedValueOnce(Response.json({ data: { documents: [
      { name: "fake.pdf", mimeType: "application/pdf", size: 300, url: "data:text/html,private" },
    ] } }));
    await expect(fetchKycDocuments(verificationId)).rejects.toThrow("Couldn't load the documents.");
  });
});

describe("review decisions", () => {
  it("approves with a single PATCH and no rejection body", async () => {
    request.mockResolvedValueOnce(new Response());
    await submitKycDecision(approve);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(
      expect.stringContaining("/admin/verifications/verification-42/approve"), { method: "PATCH" },
    );
  });

  it.each([true, false])("sends the trimmed note with resendLink=%s", async (resendLink) => {
    request.mockResolvedValueOnce(new Response());
    await submitKycDecision({ ...reject, resendLink });
    expect(request).toHaveBeenCalledWith(
      expect.stringContaining("/admin/verifications/verification-42/reject"),
      expect.objectContaining({
        method: "PATCH", body: JSON.stringify({ reason: reject.reason.trim(), resendLink }),
      }),
    );
  });

  it("refuses blank notes and fixture IDs without making a live request", async () => {
    await expect(submitKycDecision({ ...reject, reason: "  " })).rejects.toThrow("note");
    await expect(submitKycDecision({ ...approve, verificationId: "fixture-0-0" })).rejects.toThrow();
    expect(request).not.toHaveBeenCalled();
  });

  it.each([approve, reject])("removes a row and refreshes both lists after $action", async (decision) => {
    const client = new QueryClient();
    jest.mocked(useQueryClient).mockReturnValue(client);
    client.setQueryData(pendingKycKey, [{ verificationId }, { verificationId: "another" }]);
    client.setQueryData(["users"], []);
    useKycDecision();
    const options = jest.mocked(useMutation).mock.calls[0][0]!;
    expect(options.retry).toBe(false);
    request.mockResolvedValueOnce(Response.json({ message: "Already reviewed" }, { status: 400 }));
    const cache = client.getMutationCache();
    await expect(cache.build(client, options).execute(decision)).rejects.toThrow("Already reviewed");
    expect(request).toHaveBeenCalledTimes(1);
    expect(client.getQueryData(pendingKycKey)).toHaveLength(2);
    request.mockResolvedValueOnce(new Response());
    await cache.build(client, options).execute(decision);
    expect(client.getQueryData(pendingKycKey)).toEqual([{ verificationId: "another" }]);
    expect(client.getQueryState(pendingKycKey)?.isInvalidated).toBe(true);
    expect(client.getQueryState(["users"])?.isInvalidated).toBe(true);
    client.clear();
  });
});
