"use client";

import { X, FileText, Image, Search, Download } from "lucide-react";
import { useUserDocuments } from "@/lib/queries/user-queries";
import type { ManagedUser } from "@/lib/types/user";

type ViewDocumentModalProps = {
  user: ManagedUser;
  onClose: () => void;
};

export default function ViewDocumentModal({
  user,
  onClose,
}: ViewDocumentModalProps) {
  const { data: documents = [], isLoading } = useUserDocuments(user.id);
  const targetUserName = `${user.firstName} ${user.lastName}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="flex w-full max-w-lg flex-col rounded-xl border border-pagsubay-slate-200 bg-white shadow-lg font-pagsubay">
        <div className="flex items-center justify-between border-b border-pagsubay-slate-200 px-6 py-4">
          <h2 className="text-sm font-semibold text-pagsubay-slate-800">
            KYC Documents for{" "}
            <span className="font-bold">{targetUserName}</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-pagsubay-slate-400 transition-colors hover:text-pagsubay-slate-600"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto px-6 py-4 space-y-3">
          {isLoading ? (
            <p className="text-sm text-pagsubay-slate-500">Loading documents...</p>
          ) : documents.length === 0 ? (
            <p className="text-sm text-pagsubay-slate-500">
              No documents uploaded for this user.
            </p>
          ) : (
            documents.map((doc, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg border border-pagsubay-slate-200 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-pagsubay-sky-600/10 text-pagsubay-sky-600">
                    {doc.type === "image" ? (
                      <Image size={16} />
                    ) : (
                      <FileText size={16} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-pagsubay-sky-600">
                      {doc.name}
                    </p>
                    <p className="text-xs text-pagsubay-slate-400">{doc.size}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-pagsubay-slate-400">
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Preview"
                    className="transition-colors hover:text-pagsubay-slate-600"
                  >
                    <Search size={15} />
                  </a>
                  <a
                    href={doc.url}
                    download
                    aria-label="Download"
                    className="transition-colors hover:text-pagsubay-slate-600"
                  >
                    <Download size={15} />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex justify-end border-t border-pagsubay-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-pagsubay-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
