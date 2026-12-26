"use client";

import { Download, Eye, FileText, FolderOpen, ImageIcon } from "lucide-react";
import {
  ErrorNotice,
  LoadingLine,
  ManagementDialog,
  secondaryButton,
} from "@/components/features/managementUi";
import { useUserDocuments } from "@/lib/queries/user-queries";
import type { ManagedUser } from "@/lib/types/user";

type ViewDocumentModalProps = {
  user: ManagedUser;
  onClose: () => void;
};

const fileAction =
  "grid size-8 shrink-0 place-items-center rounded-md text-pagsubay-slate-600 transition-colors duration-150 hover:bg-pagsubay-slate-100 hover:text-pagsubay-slate-900 active:bg-pagsubay-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 motion-reduce:transition-none";

export default function ViewDocumentModal({
  user,
  onClose,
}: ViewDocumentModalProps) {
  const { data, isLoading, isError, isFetching, refetch } = useUserDocuments(user.id);
  const documents = data ?? [];
  const targetUserName = `${user.firstName} ${user.lastName}`;

  return (
    <ManagementDialog
      title={`KYC documents for ${targetUserName}`}
      onClose={onClose}
      className="sm:max-w-lg"
      footer={
        <button type="button" onClick={onClose} className={secondaryButton}>
          Close
        </button>
      }
    >
      {isLoading ? (
        <LoadingLine>Loading documents…</LoadingLine>
      ) : isError && !data ? (
        // A failed request is not an empty list: say so, and offer a retry.
        <ErrorNotice
          title="Couldn't load the documents."
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        >
          This doesn&apos;t mean none were uploaded.
        </ErrorNotice>
      ) : documents.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-pagsubay-slate-300 px-4 py-8 text-center">
          <FolderOpen className="size-5 text-pagsubay-slate-500" aria-hidden="true" />
          <p className="text-sm text-pagsubay-slate-600">No documents uploaded for this user.</p>
        </div>
      ) : (
        <ul className="flex max-h-[min(420px,55dvh)] flex-col gap-2 overflow-y-auto">
          {documents.map((doc, idx) => (
            <li
              key={`${doc.name}-${idx}`}
              className="flex items-center gap-3 rounded-md border border-pagsubay-slate-200 px-3 py-2.5"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-pagsubay-sky-50 text-pagsubay-sky-700">
                {doc.type === "image" ? (
                  <ImageIcon className="size-4" aria-hidden="true" />
                ) : (
                  <FileText className="size-4" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-pagsubay-slate-900" title={doc.name}>
                  {doc.name}
                </p>
                <p className="text-xs tabular-nums text-pagsubay-slate-600">
                  {doc.type === "image" ? "Image" : "PDF"} · {doc.size}
                </p>
              </div>
              <a
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                title="Preview"
                aria-label={`Preview ${doc.name} (opens in a new tab)`}
                className={fileAction}
              >
                <Eye className="size-4" aria-hidden="true" />
              </a>
              <a
                href={doc.url}
                download
                title="Download"
                aria-label={`Download ${doc.name}`}
                className={fileAction}
              >
                <Download className="size-4" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </ManagementDialog>
  );
}
