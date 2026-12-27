import { InvalidInvitationError } from "@/lib/auth/invitation-error";
import type { VerificationDocument } from "@/lib/types/auth";

/** Where one chosen file is on its way to the backend. */
export type UploadStatus =
  | { state: "queued" }
  /** progress runs from 0 to 1. */
  | { state: "uploading"; progress: number }
  | { state: "uploaded"; document: VerificationDocument }
  | { state: "failed"; message: string };

/** Upload statuses by fileKey. A file with no entry has not been tried yet. */
export type UploadStatuses = Readonly<Record<string, UploadStatus>>;

/** What Register is doing, for its button. */
export type RegistrationPhase =
  | { step: "uploading"; current: number; total: number }
  | { step: "completing" };

/** Identifies a chosen file: the same file chosen twice gets the same key. */
export const fileKey = (file: File) => `${file.name}:${file.size}:${file.lastModified}`;

/** The backend refused an upload for sending too many in a short time (429). */
export class RateLimitedError extends Error {
  constructor(
    message = "Too many uploads in a short time. Wait a minute, then press Register again.",
  ) {
    super(message);
    this.name = "RateLimitedError";
  }
}

/** Some files didn't upload, so sign-up was not completed. */
export class UploadsIncompleteError extends Error {
  constructor(
    readonly failed: number,
    readonly rateLimited: boolean,
  ) {
    super(
      rateLimited
        ? new RateLimitedError().message
        : `${failed === 1 ? "1 file didn't" : `${failed} files didn't`} upload. Press Register to try ${
            failed === 1 ? "it" : "them"
          } again, or remove ${failed === 1 ? "it" : "them"}.`,
    );
    this.name = "UploadsIncompleteError";
  }
}

/** The statuses of the files still chosen: a removed file is forgotten. */
export function keepStatusesFor(files: File[], statuses: UploadStatuses): UploadStatuses {
  const kept: Record<string, UploadStatus> = {};
  for (const file of files) {
    const key = fileKey(file);
    if (statuses[key]) kept[key] = statuses[key];
  }
  return kept;
}

/** The chosen files the backend doesn't hold yet, in the order they were chosen. */
export const filesToUpload = (files: File[], statuses: UploadStatuses) =>
  files.filter((file) => statuses[fileKey(file)]?.state !== "uploaded");

type UploadMissingOptions = {
  files: File[];
  /** What earlier attempts achieved: uploaded files are not sent again. */
  statuses: UploadStatuses;
  upload: (file: File, onProgress: (fraction: number) => void) => Promise<VerificationDocument>;
  onStatus: (key: string, status: UploadStatus) => void;
  onPhase?: (phase: RegistrationPhase) => void;
};

/**
 * Uploads, one at a time, every file the backend doesn't hold yet, and
 * returns the documents for all the files, in order.
 *
 * An ordinary failure doesn't stop the others, so the applicant sees every
 * failure at once. A rate limit stops the rest, which would only fail too,
 * and an expired invitation stops everything.
 */
export async function uploadMissing({
  files,
  statuses,
  upload,
  onStatus,
  onPhase,
}: UploadMissingOptions): Promise<VerificationDocument[]> {
  const current: Record<string, UploadStatus> = { ...keepStatusesFor(files, statuses) };
  const set = (file: File, status: UploadStatus) => {
    const key = fileKey(file);
    current[key] = status;
    onStatus(key, status);
  };

  const pending = filesToUpload(files, current);
  for (const file of pending) set(file, { state: "queued" });

  let failed = 0;
  for (const [index, file] of pending.entries()) {
    onPhase?.({ step: "uploading", current: index + 1, total: pending.length });
    set(file, { state: "uploading", progress: 0 });
    // Progress events come far faster than a percent changes.
    let shownPercent = 0;
    try {
      const document = await upload(file, (fraction) => {
        const percent = Math.floor(Math.min(Math.max(fraction, 0), 1) * 100);
        if (percent === shownPercent) return;
        shownPercent = percent;
        set(file, { state: "uploading", progress: percent / 100 });
      });
      set(file, { state: "uploaded", document });
    } catch (error) {
      if (error instanceof InvalidInvitationError) {
        set(file, { state: "queued" });
        throw error;
      }
      const message = error instanceof Error ? error.message : "Couldn't upload the file.";
      set(file, { state: "failed", message });
      if (error instanceof RateLimitedError) {
        throw new UploadsIncompleteError(pending.length - index, true);
      }
      failed += 1;
    }
  }

  if (failed > 0) throw new UploadsIncompleteError(failed, false);

  return files.map((file) => {
    const status = current[fileKey(file)];
    if (status?.state !== "uploaded") throw new Error(`“${file.name}” has not uploaded.`);
    return status.document;
  });
}
