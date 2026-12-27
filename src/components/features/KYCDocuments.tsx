"use client";

import Image from "next/image";
import { useState } from "react";
import { Download, ExternalLink, FileText, ImageIcon, RefreshCw } from "lucide-react";
import { ErrorNotice, LoadingLine, Spinner, ghostButton, iconButton } from "./managementUi";
import { FieldError } from "@/components/shared/formControls";
import type { KycDocument } from "@/lib/types/kyc";
import { cn } from "@/lib/utils";

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isImage(file: KycDocument) {
  return ["image/jpeg", "image/png"].includes(file.mimeType);
}

function DocumentPreview({ file }: { file: KycDocument }) {
  const [failed, setFailed] = useState(false);

  if (failed || (!isImage(file) && file.mimeType !== "application/pdf")) {
    return (
      <p role="status" className="rounded-md border border-dashed border-pagsubay-slate-300 p-5 text-center text-sm text-pagsubay-slate-600">
        Preview unavailable. Open the file in a new tab or refresh the links.
      </p>
    );
  }
  return (
    <div className="relative overflow-hidden rounded-md border border-pagsubay-slate-200 bg-pagsubay-slate-50">
      {isImage(file) ? (
        <div className="relative h-[clamp(10rem,32dvh,20rem)]">
          <Image
            unoptimized
            fill
            src={file.url}
            referrerPolicy="no-referrer"
            alt={`Preview of ${file.name}`}
            className="object-contain"
            onError={() => setFailed(true)}
          />
        </div>
      ) : (
        <iframe
          src={file.url}
          referrerPolicy="no-referrer"
          title={`Preview of ${file.name}`}
          className="block h-[clamp(12rem,42dvh,28rem)] w-full"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function DocumentRow({ file, selected, onSelect }: {
  file: KycDocument;
  selected: boolean;
  onSelect: () => void;
}) {
  const [downloading, setDownloading] = useState(false);
  const [failed, setFailed] = useState(false);
  const Icon = isImage(file) ? ImageIcon : FileText;

  // Browsers can ignore the download attribute on cross-origin storage links.
  async function download() {
    setDownloading(true);
    setFailed(false);
    try {
      const response = await fetch(file.url, {
        credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer",
      });
      if (!response.ok) throw new Error();
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setFailed(true);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <li className={cn(
      "rounded-md border p-2",
      selected ? "border-pagsubay-sky-600 bg-pagsubay-sky-50" : "border-pagsubay-slate-200",
    )}>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-pressed={selected}
          onClick={onSelect}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-sm px-1 text-left text-pagsubay-sky-700 hover:text-pagsubay-sky-800 focus-visible:outline-2 focus-visible:outline-pagsubay-sky-600"
        >
          <Icon className="size-5 shrink-0" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold" title={file.name}>
              <span className="sr-only">Preview </span>{file.name}
            </span>
            <span className="block text-xs tabular-nums text-pagsubay-slate-600">
              {file.mimeType.split("/").pop()?.toUpperCase()} · {fileSize(file.size)}
            </span>
          </span>
        </button>
        <a
          href={file.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${file.name} in a new tab`}
          title="Open in a new tab"
          className={iconButton}
        >
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={download}
          disabled={downloading}
          aria-label={`Download ${file.name}`}
          title="Download"
          className={iconButton}
        >
          {downloading ? <Spinner /> : <Download className="size-4" aria-hidden="true" />}
        </button>
      </div>
      {failed && <FieldError>Download failed. Refresh the links or open the file to save it.</FieldError>}
    </li>
  );
}

type DocumentsProps = {
  files: KycDocument[];
  loading: boolean;
  error: boolean;
  onRefresh: () => void;
  selected: number;
  onSelect: (index: number) => void;
};

export default function KYCDocuments({
  files, loading, error, onRefresh, selected, onSelect,
}: DocumentsProps) {
  if (error) {
    return <ErrorNotice title="Couldn't load the documents." onRetry={onRefresh} isRetrying={loading} />;
  }
  if (loading) return <LoadingLine>Loading documents…</LoadingLine>;
  if (!files.length) {
    return <ErrorNotice title="No documents were uploaded." onRetry={onRefresh} />;
  }

  const active = files[selected] ? selected : 0;
  return (
    <div className="space-y-3">
      <DocumentPreview key={active} file={files[active]} />
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-pagsubay-slate-800">Documents ({files.length})</p>
        <button type="button" className={ghostButton} onClick={onRefresh}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Refresh links
        </button>
      </div>
      <ul className="space-y-2">
        {files.map((file, index) => (
          <DocumentRow
            key={`${index}-${file.name}`}
            file={file}
            selected={active === index}
            onSelect={() => onSelect(index)}
          />
        ))}
      </ul>
    </div>
  );
}
