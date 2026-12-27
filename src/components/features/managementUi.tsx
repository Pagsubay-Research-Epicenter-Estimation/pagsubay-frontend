"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import {
  iconButtonClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/components/shared/formControls";
import { CircleAlert, LoaderCircle, RotateCw, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/*
 * The controls of the User and KYC Management screens, in the map sidebar's
 * language: sky-700 solids (white on sky-600 falls short of 4.5:1), slate-300
 * outlines, 40px fields and a sky focus outline.
 */

const focusOutline =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600";

export const primaryButton = primaryButtonClassName;

export const secondaryButton = secondaryButtonClassName;

export const destructiveButton = cn(
  primaryButton,
  "bg-pagsubay-red-600 hover:bg-pagsubay-red-700 active:bg-pagsubay-red-700",
);

/** A secondary button sized for a table row. */
export const compactSecondaryButton = `inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md border border-pagsubay-slate-300 bg-white px-3 text-[13px] font-semibold text-pagsubay-slate-800 transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out active:scale-[0.97] disabled:active:scale-100 motion-reduce:active:scale-100 hover:bg-pagsubay-slate-50 active:bg-pagsubay-slate-100 disabled:cursor-not-allowed disabled:border-pagsubay-slate-200 disabled:bg-pagsubay-slate-50 disabled:text-pagsubay-slate-500 motion-reduce:transition-none ${focusOutline}`;

/** A quiet sky text button for a table row, such as "View documents". */
export const ghostButton = `inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 text-[13px] font-semibold text-pagsubay-sky-700 transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-out active:scale-[0.97] disabled:active:scale-100 motion-reduce:active:scale-100 hover:bg-pagsubay-sky-50 hover:text-pagsubay-sky-800 active:bg-pagsubay-sky-100 disabled:cursor-not-allowed disabled:text-pagsubay-slate-500 motion-reduce:transition-none ${focusOutline}`;

/** A square outlined icon button, such as the table pager's arrows. */
export const iconButton = iconButtonClassName;

/** 16px text on phones, so iOS doesn't zoom in on focus; 14px from sm up. */
export const textInput =
  "h-10 w-full min-w-0 rounded-md border border-pagsubay-slate-300 bg-white px-3 text-base text-pagsubay-slate-900 outline-none transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-pagsubay-slate-500 focus:border-pagsubay-sky-600 focus:ring-2 focus:ring-pagsubay-sky-600/20 disabled:cursor-not-allowed disabled:bg-pagsubay-slate-50 disabled:text-pagsubay-slate-500 motion-reduce:transition-none sm:text-sm";

/** Classes for shadcn's SelectTrigger, matching the text fields. */
export const selectTrigger =
  "h-10 data-[size=default]:h-10 w-full rounded-md border-pagsubay-slate-300 bg-white px-3 text-base text-pagsubay-slate-900 shadow-none transition-[border-color,box-shadow] duration-150 ease-out hover:bg-pagsubay-slate-50 focus-visible:border-pagsubay-sky-600 focus-visible:ring-2 focus-visible:ring-pagsubay-sky-600/20 data-[state=open]:border-pagsubay-sky-600 motion-reduce:transition-none sm:text-sm";

export const fieldLabel = "text-xs font-semibold text-pagsubay-slate-700";

/** The spinner inside a busy button or a loading line. */
export function Spinner({ className }: { className?: string }) {
  return (
    <LoaderCircle
      aria-hidden="true"
      className={cn("size-4 shrink-0 animate-spin motion-reduce:animate-none", className)}
    />
  );
}

/** One line saying what is loading, announced to screen readers. */
export function LoadingLine({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-2 text-sm text-pagsubay-slate-600">
      <Spinner className="text-pagsubay-sky-700" />
      {children}
    </p>
  );
}

/** A failure: what went wrong and, when it can be retried, a Try again button. */
export function ErrorNotice({
  title,
  children,
  onRetry,
  isRetrying = false,
  className,
}: {
  title: string;
  children?: ReactNode;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-md border border-pagsubay-slate-300 bg-pagsubay-slate-50 p-3 text-left",
        className,
      )}
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-pagsubay-red-700" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-pagsubay-slate-900">{title}</p>
        {children ? <p className="mt-0.5 text-sm text-pagsubay-slate-700">{children}</p> : null}
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className={cn(compactSecondaryButton, "mt-3")}
          >
            {isRetrying ? <Spinner /> : <RotateCw className="size-4" aria-hidden="true" />}
            {isRetrying ? "Trying again…" : "Try again"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

type ManagementDialogProps = {
  title: ReactNode;
  description?: ReactNode;
  /** The dialog's body, between the title and the footer. */
  children?: ReactNode;
  /** The actions: secondary first, then the primary. */
  footer?: ReactNode;
  /** Called on Escape, a click outside, the close button or a footer close. */
  onClose: () => void;
  /** Prevent dismissing a decision while it is being saved. */
  busy?: boolean;
  /** The opener may have disappeared after a successful table action. */
  onReturnFocus?: () => void;
  /** Width classes, such as sm:max-w-lg. */
  className?: string;
};

/**
 * A dialog on shadcn's Dialog: a labelled title, focus kept inside and
 * returned on close, Escape and outside clicks to close, and a close button
 * in every state, loading and error included. It is open while it is
 * rendered, so callers show it with a condition and hide it in onClose.
 */
export function ManagementDialog({
  title,
  description,
  children,
  footer,
  onClose,
  busy = false,
  onReturnFocus,
  className,
}: ManagementDialogProps) {
  // Radix hands focus back to a DialogTrigger on close. These dialogs open
  // from plain buttons, so remember what had focus and go back to it.
  const returnFocusRef = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body) {
      returnFocusRef.current = active;
    }
  }, []);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        aria-busy={busy || undefined}
        onEscapeKeyDown={(event) => { if (busy) event.preventDefault(); }}
        onInteractOutside={(event) => { if (busy) event.preventDefault(); }}
        // Without a description, say so, or Radix warns about a missing one.
        {...(description ? {} : { "aria-describedby": undefined })}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const active = document.activeElement;
          // Another dialog has taken focus, as Invite's confirmation does.
          if (active instanceof HTMLElement && active.closest('[role="dialog"]')) return;
          if (onReturnFocus) return onReturnFocus();
          if (returnFocusRef.current?.isConnected) returnFocusRef.current.focus();
        }}
        // grid-cols-1 lets a long file name truncate instead of widening the dialog.
        className={cn(
          "max-h-[calc(100dvh-2rem)] grid-cols-1 gap-0 overflow-y-auto rounded-md border-pagsubay-slate-200 p-0 shadow-lg sm:max-w-md motion-reduce:animate-none!",
          className,
        )}
      >
        <DialogHeader className={cn("gap-1 px-5 pr-14 pt-5 text-left", children ? "pb-4" : "pb-5")}>
          <DialogTitle className="wrap-anywhere text-lg font-semibold leading-snug text-pagsubay-slate-900">
            {title}
          </DialogTitle>
          {description ? (
            <DialogDescription className="text-sm leading-relaxed text-pagsubay-slate-600">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>

        {children ? <div className="px-5 pb-5">{children}</div> : null}

        {footer ? (
          <DialogFooter className="rounded-b-md border-t border-pagsubay-slate-200 bg-pagsubay-slate-50 px-5 py-3">
            {footer}
          </DialogFooter>
        ) : null}

        {/* Last in the DOM, so focus starts on the dialog's own controls. */}
        <DialogClose
          disabled={busy}
          className={`absolute right-3 top-3 grid size-8 place-items-center rounded-md text-pagsubay-slate-600 transition-colors duration-150 ease-out hover:bg-pagsubay-slate-100 hover:text-pagsubay-slate-900 active:bg-pagsubay-slate-200 motion-reduce:transition-none ${focusOutline}`}
        >
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only">Close</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
