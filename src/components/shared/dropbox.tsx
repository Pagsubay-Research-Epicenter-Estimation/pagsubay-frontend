"use client";
import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { CloudUpload, FileText, X } from "lucide-react";
import { FieldError } from "@/components/shared/formControls";
import { cn } from "@/lib/utils";

interface DropboxProps {
  /** Called with every file chosen so far, each time the list changes. */
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  /** Replaces the zone's "Choose files or drag them here". */
  label?: string;
  className?: string;
  /** The file input's id, e.g. for an outside <label htmlFor>. */
  id?: string;
  disabled?: boolean;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

const fileKey = (file: File) => `${file.name}:${file.size}:${file.lastModified}`;

const quoted = (files: File[]) => files.map((file) => `“${file.name}”`).join(", ");

const fileCount = (count: number) =>
  count === 0 ? "No files" : count === 1 ? "1 file" : `${count} files`;

/** Whether a file matches an input's accept list, which drops skip. */
function acceptsFile(file: File, accept: string) {
  const rules = accept
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule === "*" || rule === "*/*") return true;
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

/** ".pdf,.doc,.docx" → "PDF, DOC or DOCX"; null when accept names no extensions. */
function describeAccept(accept: string) {
  const extensions = accept
    .split(",")
    .map((rule) => rule.trim())
    .filter((rule) => rule.startsWith("."))
    .map((rule) => rule.slice(1).toUpperCase());
  if (extensions.length === 0) return null;
  if (extensions.length === 1) return extensions[0];
  return `${extensions.slice(0, -1).join(", ")} or ${extensions.at(-1)}`;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * A file picker that also takes dropped files. The zone is the file input's
 * label, so a click, a tap, or Space and Enter on the focused input open the
 * picker. Chosen files reach onFilesSelected at once and can be removed.
 */
export default function Dropbox({
  onFilesSelected,
  accept = "*",
  multiple = false,
  maxSizeMB = 10,
  label,
  className,
  id,
  disabled = false,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: DropboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const textId = `${inputId}-text`;
  const hintId = `${inputId}-hint`;
  // Not "-error": a form may put its own error under the picker with that id.
  const errorId = `${inputId}-rejected`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Read out by screen readers when files are added or removed.
  const [status, setStatus] = useState("");

  const types = describeAccept(accept);
  const hint = `${types ? `${types} ` : ""}${multiple ? "files" : "file"}, up to ${maxSizeMB} MB${
    multiple ? " each" : ""
  }.`;

  const addFiles = (incoming: File[]) => {
    if (disabled || incoming.length === 0) return;
    const maxBytes = maxSizeMB * 1024 * 1024;
    const tooBig = incoming.filter((file) => file.size > maxBytes);
    const wrongType = incoming.filter(
      (file) => file.size <= maxBytes && !acceptsFile(file, accept),
    );
    const accepted = incoming.filter(
      (file) => file.size <= maxBytes && acceptsFile(file, accept),
    );

    const problems: string[] = [];
    if (tooBig.length > 0) {
      problems.push(
        `${quoted(tooBig)} ${tooBig.length === 1 ? "is" : "are"} larger than ${maxSizeMB} MB.`,
      );
    }
    if (wrongType.length > 0) {
      const one = wrongType.length === 1;
      problems.push(
        types
          ? `${quoted(wrongType)} ${one ? "isn't a" : "aren't"} ${types} ${one ? "file" : "files"}.`
          : `${quoted(wrongType)} ${one ? "isn't an accepted file" : "aren't accepted files"}.`,
      );
    }
    setError(problems.length > 0 ? problems.join(" ") : null);
    if (accepted.length === 0) return;

    const known = new Set(files.map(fileKey));
    const added = multiple
      ? accepted.filter((file) => !known.has(fileKey(file)))
      : [accepted[0]];
    if (added.length === 0) {
      setStatus(`${quoted(accepted)} already chosen.`);
      return;
    }
    const next = multiple ? [...files, ...added] : added;
    setFiles(next);
    onFilesSelected(next);
    setStatus(`Added ${quoted(added)}. ${fileCount(next.length)} chosen.`);
  };

  const removeFile = (file: File) => {
    const next = files.filter((chosen) => chosen !== file);
    setFiles(next);
    setError(null);
    onFilesSelected(next);
    setStatus(`Removed “${file.name}”. ${fileCount(next.length)} chosen.`);
    // The remove button is gone, so focus returns to the picker.
    inputRef.current?.focus();
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(e.target.files ?? []));
    // Cleared so a removed file can be chosen again.
    e.target.value = "";
  };

  const handleDragOver = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = disabled ? "none" : "copy";
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLLabelElement>) => {
    // Moving onto the zone's own icon or text is not leaving it.
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {/* Visually hidden but focusable: the zone below draws its focus ring. */}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={handleChange}
        aria-labelledby={[ariaLabelledBy, textId].filter(Boolean).join(" ")}
        aria-describedby={[hintId, error ? errorId : null, ariaDescribedBy]
          .filter(Boolean)
          .join(" ")}
        aria-invalid={ariaInvalid || undefined}
        className="peer sr-only"
      />
      <label
        htmlFor={inputId}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-1.5 rounded-md border border-dashed px-6 py-6 text-center transition-colors duration-150 ease-out motion-reduce:transition-none",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pagsubay-sky-600",
          disabled
            ? "cursor-not-allowed border-pagsubay-slate-300 bg-pagsubay-slate-50"
            : isDragging
              ? "cursor-copy border-solid border-pagsubay-sky-600 bg-pagsubay-sky-50"
              : cn(
                  "cursor-pointer bg-white hover:border-pagsubay-sky-600 hover:bg-pagsubay-slate-50 active:bg-pagsubay-slate-100",
                  ariaInvalid ? "border-pagsubay-red-600" : "border-pagsubay-slate-400",
                ),
        )}
      >
        <CloudUpload
          className={cn("size-7", disabled ? "text-pagsubay-slate-500" : "text-pagsubay-sky-700")}
          aria-hidden="true"
        />
        <span id={textId} className="text-sm text-pagsubay-slate-700">
          {label ?? (
            <>
              <span
                className={cn(
                  "font-semibold underline underline-offset-2",
                  disabled ? "text-pagsubay-slate-600" : "text-pagsubay-sky-700",
                )}
              >
                {multiple ? "Choose files" : "Choose a file"}
              </span>{" "}
              {multiple ? "or drag them here" : "or drag it here"}
            </>
          )}
        </span>
        <span id={hintId} className="text-xs text-balance text-pagsubay-slate-600">
          {hint[0].toUpperCase() + hint.slice(1)}
        </span>
      </label>

      {error ? <FieldError id={errorId}>{error}</FieldError> : null}

      {files.length > 0 ? (
        <ul aria-label="Chosen files" className="flex flex-col gap-1.5">
          {files.map((file) => (
            <li
              key={fileKey(file)}
              className="flex items-center gap-3 rounded-md border border-pagsubay-slate-200 bg-pagsubay-slate-50 py-1 pl-3 pr-1"
            >
              <FileText className="size-4 shrink-0 text-pagsubay-slate-500" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-sm text-pagsubay-slate-800" title={file.name}>
                {file.name}
              </span>
              <span className="shrink-0 text-xs tabular-nums text-pagsubay-slate-600">
                {formatSize(file.size)}
              </span>
              <button
                type="button"
                onClick={() => removeFile(file)}
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                className="grid size-8 shrink-0 place-items-center rounded-md text-pagsubay-slate-600 transition-colors duration-150 ease-out hover:bg-pagsubay-slate-200 hover:text-pagsubay-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pagsubay-sky-600 active:bg-pagsubay-slate-300 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  );
}
