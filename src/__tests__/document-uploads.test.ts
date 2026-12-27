import { InvalidInvitationError } from "@/lib/auth/invitation-error";
import {
  RateLimitedError,
  UploadsIncompleteError,
  fileKey,
  filesToUpload,
  keepStatusesFor,
  uploadMissing,
  type UploadStatus,
  type UploadStatuses,
} from "@/lib/uploads/document-uploads";
import type { VerificationDocument } from "@/lib/types/auth";

// Made-up files only: KYC documents are personal data.
const file = (name: string, type = "application/pdf") =>
  new File(["fake contents"], name, { type, lastModified: 1 });

const documentFor = (f: File): VerificationDocument => ({
  bucket: "kyc-documents",
  objectKey: `fake/${f.name}`,
  originalName: f.name,
  mimeType: f.type,
});

function run(files: File[], statuses: UploadStatuses, upload: jest.Mock) {
  const seen: Record<string, UploadStatus> = { ...statuses };
  const onStatus = jest.fn((key: string, status: UploadStatus) => { seen[key] = status; });
  const onPhase = jest.fn();
  const result = uploadMissing({ files, statuses, upload, onStatus, onPhase });
  return { result, seen, onStatus, onPhase };
}

describe("uploadMissing", () => {
  const a = file("id-front.png", "image/png");
  const b = file("id-back.jpg", "image/jpeg");
  const c = file("certificate.pdf");

  it("uploads every file in order and returns their documents", async () => {
    const upload = jest.fn(async (f: File, onProgress: (n: number) => void) => {
      onProgress(0.5);
      return documentFor(f);
    });
    const { result, seen, onPhase } = run([a, b], {}, upload);
    await expect(result).resolves.toEqual([documentFor(a), documentFor(b)]);
    expect(upload.mock.calls.map(([f]) => f)).toEqual([a, b]);
    expect(seen[fileKey(a)]).toEqual({ state: "uploaded", document: documentFor(a) });
    expect(onPhase.mock.calls.map(([p]) => p)).toEqual([
      { step: "uploading", current: 1, total: 2 },
      { step: "uploading", current: 2, total: 2 },
    ]);
  });

  it("reports progress in whole percents and only when it changes", async () => {
    const upload = jest.fn(async (f: File, onProgress: (n: number) => void) => {
      onProgress(0.421);
      onProgress(0.429);
      onProgress(0.9);
      return documentFor(f);
    });
    const { result, onStatus } = run([a], {}, upload);
    await result;
    const progress = onStatus.mock.calls
      .map(([, status]) => status)
      .filter((status) => status.state === "uploading")
      .map((status) => status.progress);
    expect(progress).toEqual([0, 0.42, 0.9]);
  });

  it("keeps going past an ordinary failure, then refuses to complete", async () => {
    const upload = jest.fn(async (f: File) => {
      if (f === b) throw new Error("Network down");
      return documentFor(f);
    });
    const { result, seen } = run([a, b, c], {}, upload);
    const error = await result.catch((e) => e);
    expect(error).toBeInstanceOf(UploadsIncompleteError);
    expect(error).toMatchObject({ failed: 1, rateLimited: false });
    expect(upload).toHaveBeenCalledTimes(3);
    expect(seen[fileKey(b)]).toEqual({ state: "failed", message: "Network down" });
    expect(seen[fileKey(c)].state).toBe("uploaded");
  });

  it("retries only the files that failed, so nothing is sent twice", async () => {
    const statuses: UploadStatuses = {
      [fileKey(a)]: { state: "uploaded", document: documentFor(a) },
      [fileKey(b)]: { state: "failed", message: "Network down" },
    };
    const upload = jest.fn(async (f: File) => documentFor(f));
    const { result } = run([a, b], statuses, upload);
    await expect(result).resolves.toEqual([documentFor(a), documentFor(b)]);
    expect(upload.mock.calls.map(([f]) => f)).toEqual([b]);
  });

  it("stops at a rate limit and leaves the rest queued", async () => {
    const upload = jest.fn(async (f: File) => {
      if (f === b) throw new RateLimitedError();
      return documentFor(f);
    });
    const { result, seen } = run([a, b, c], {}, upload);
    const error = await result.catch((e) => e);
    expect(error).toMatchObject({ rateLimited: true, failed: 2 });
    expect(error.message).toMatch(/wait a minute/i);
    expect(upload).toHaveBeenCalledTimes(2);
    expect(seen[fileKey(a)].state).toBe("uploaded");
    expect(seen[fileKey(c)]).toEqual({ state: "queued" });
  });

  it("stops everything when the invitation has expired", async () => {
    const upload = jest.fn(async () => { throw new InvalidInvitationError(); });
    const { result } = run([a, b], {}, upload);
    await expect(result).rejects.toBeInstanceOf(InvalidInvitationError);
    expect(upload).toHaveBeenCalledTimes(1);
  });
});

describe("upload bookkeeping", () => {
  const a = file("a.pdf");
  const b = file("b.pdf");
  const statuses: UploadStatuses = {
    [fileKey(a)]: { state: "uploaded", document: documentFor(a) },
    [fileKey(b)]: { state: "failed", message: "Network down" },
  };

  it("forgets a removed file", () => {
    expect(keepStatusesFor([b], statuses)).toEqual({ [fileKey(b)]: statuses[fileKey(b)] });
  });

  it("lists only files the backend doesn't hold yet", () => {
    const c = file("c.pdf");
    expect(filesToUpload([a, b, c], statuses)).toEqual([b, c]);
  });
});
