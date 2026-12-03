// src/components/feature/ReviewKYCDocumentModal.tsx
"use client";

import { useState } from "react";
import { X, Check, Search, Download, FileText, Image } from "lucide-react";
import { useUser } from "@/lib/queries/auth-queries";

// SAMPLE USAGE:
// <ReviewKYCDocumentModal
//   targetUserName="Juan Dela Cruz"
//   documents={[
//     { name: "IMG-12345678-placeholder.png", size: "1.23 MB", type: "image", url: "/path/to/file" },
//     { name: "dela-cruz.pdf", size: "1.23 MB", type: "pdf", url: "/path/to/file" },
//   ]}
//   previewImageUrl="/path/to/preview.png"
//   onClose={() => setShowModal(false)}
// />

type KYCDocument = {
  name: string;
  size: string;
  type: "image" | "pdf";
  url: string;
};

type ReviewKYCDocumentModalProps = {
  targetUserName: string;         // full name of the applicant being reviewed
  documents: KYCDocument[];       // list of uploaded KYC files
  previewImageUrl?: string;       // optional preview image shown at top
  onClose: () => void;
};

type ModalStep = "review" | "confirm" | "success";

export default function ReviewKYCDocumentModal({
  targetUserName,
  documents,
  previewImageUrl,
  onClose,
}: ReviewKYCDocumentModalProps) {
  const { data: user } = useUser(); // current logged-in admin/reviewer
  const [step, setStep] = useState<ModalStep>("review");

  /* ── STEP 1 – Document Review ─────────────────────────────────── */
  if (step === "review") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="flex w-full max-w-lg flex-col rounded-xl border border-pagsubay-slate-200 bg-white shadow-lg font-pagsubay">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-pagsubay-slate-200 px-6 py-4">
            <h2 className="text-sm font-semibold text-pagsubay-slate-800">
              Review of KYC Documents for{" "}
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

          {/* Document Viewer */}
          <div className="max-h-[420px] overflow-y-auto px-6 py-4 space-y-3">
            {/* Preview image */}
            {previewImageUrl && (
              <div className="overflow-hidden rounded-lg border border-pagsubay-slate-200">
                <img
                  src={previewImageUrl}
                  alt="KYC document preview"
                  className="w-full object-cover"
                />
              </div>
            )}

            {/* File list */}
            {documents.map((doc, idx) => (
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
            ))}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-pagsubay-slate-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 rounded-md bg-pagsubay-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-pagsubay-red-600 focus:outline-none focus:ring-2 focus:ring-pagsubay-red-500 focus:ring-offset-2"
            >
              <X size={14} />
              Reject
            </button>
            <button
              type="button"
              onClick={() => setStep("confirm")}
              className="flex items-center gap-1.5 rounded-md bg-pagsubay-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700 focus:outline-none focus:ring-2 focus:ring-pagsubay-sky-500 focus:ring-offset-2"
            >
              <Check size={14} />
              Accept
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── STEP 2 – Confirmation ────────────────────────────────────── */
  if (step === "confirm") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="w-full max-w-sm rounded-xl border border-pagsubay-slate-200 bg-white p-7 shadow-lg font-pagsubay">
          <h2 className="mb-2 text-sm font-semibold text-pagsubay-slate-800">
            Confirmation
          </h2>
          <p className="text-sm leading-relaxed text-pagsubay-slate-500">
            This action cannot be undone. This will accept the KYC submission
            and register the applicant as a user.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setStep("review")}
              className="rounded-md border border-pagsubay-slate-300 px-4 py-2 text-sm font-medium text-pagsubay-slate-600 transition-colors hover:bg-pagsubay-slate-100 focus:outline-none focus:ring-2 focus:ring-pagsubay-slate-300 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setStep("success")}
              className="rounded-md bg-pagsubay-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700 focus:outline-none focus:ring-2 focus:ring-pagsubay-sky-500 focus:ring-offset-2"
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── STEP 3 – Success ─────────────────────────────────────────── */
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-sm rounded-xl border border-pagsubay-slate-200 bg-white p-7 shadow-lg font-pagsubay">
        <h2 className="mb-2 text-sm font-semibold text-pagsubay-slate-800">
          Success
        </h2>
        <p className="text-sm leading-relaxed text-pagsubay-slate-500">
          <span className="font-semibold text-pagsubay-slate-700">
            {targetUserName}
          </span>{" "}
          has been successfully registered as a User.
        </p>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-pagsubay-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700 focus:outline-none focus:ring-2 focus:ring-pagsubay-sky-500 focus:ring-offset-2"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
