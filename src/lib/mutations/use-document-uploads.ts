"use client";

import { useCallback, useState } from "react";
import {
  keepStatusesFor,
  type UploadStatus,
  type UploadStatuses,
} from "@/lib/uploads/document-uploads";

/**
 * Remembers, across Register attempts, how far each chosen file got, so a
 * retry doesn't send the backend a file it already holds.
 */
export function useDocumentUploads() {
  const [statuses, setStatuses] = useState<UploadStatuses>({});

  const setStatus = useCallback((key: string, status: UploadStatus) => {
    setStatuses((previous) => ({ ...previous, [key]: status }));
  }, []);

  /** Forgets the files no longer chosen. */
  const keepOnly = useCallback((files: File[]) => {
    setStatuses((previous) => keepStatusesFor(files, previous));
  }, []);

  return { statuses, setStatus, keepOnly };
}
