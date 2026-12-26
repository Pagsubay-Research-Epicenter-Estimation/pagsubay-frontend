import { useId } from "react";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Pagsubay's form pieces: 40px outlined inputs with a sky focus ring, the
 * sky-700 primary and white secondary buttons, and labelled fields whose
 * errors are announced and sit under the input they concern.
 */

export const inputClassName = [
  "h-10 w-full min-w-0 rounded-md border border-pagsubay-slate-300 bg-white px-3 text-sm text-pagsubay-slate-900 outline-hidden",
  "placeholder:text-pagsubay-slate-500",
  "transition-[border-color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
  "hover:border-pagsubay-slate-400",
  "focus-visible:border-pagsubay-sky-600 focus-visible:ring-2 focus-visible:ring-pagsubay-sky-600/20",
  "aria-invalid:border-pagsubay-red-600 aria-invalid:focus-visible:ring-pagsubay-red-600/20",
  "read-only:bg-pagsubay-slate-50 read-only:text-pagsubay-slate-700",
  "disabled:cursor-not-allowed disabled:bg-pagsubay-slate-100 disabled:text-pagsubay-slate-600",
].join(" ");

const buttonBase =
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-[color,background-color,border-color,scale] duration-150 ease-out active:scale-[0.97] disabled:active:scale-100 motion-reduce:active:scale-100 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 disabled:cursor-not-allowed disabled:bg-pagsubay-slate-300 disabled:text-pagsubay-slate-600";

export const primaryButtonClassName = `${buttonBase} bg-pagsubay-sky-700 text-white hover:bg-pagsubay-sky-800 active:bg-pagsubay-sky-800 active:brightness-90`;

export const secondaryButtonClassName = `${buttonBase} border border-pagsubay-slate-300 bg-white text-pagsubay-slate-800 hover:bg-pagsubay-slate-50 active:bg-pagsubay-slate-100 disabled:border-pagsubay-slate-300`;

/** A square 40px outlined icon button, such as a pager's arrows. Give it an aria-label. */
export const iconButtonClassName = "grid size-10 shrink-0 place-items-center rounded-md border border-pagsubay-slate-300 bg-white text-pagsubay-slate-700 transition-[color,background-color,border-color,scale] duration-150 ease-out hover:bg-pagsubay-slate-50 active:scale-[0.97] active:bg-pagsubay-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pagsubay-sky-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 motion-reduce:active:scale-100 motion-reduce:transition-none";

export const errorIdFor = (id: string) => `${id}-error`;
export const hintIdFor = (id: string) => `${id}-hint`;

/** An error under the control it concerns, announced when it appears. */
export function FieldError({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-xs font-medium leading-snug text-pagsubay-red-700"
    >
      <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

/** A problem with the whole form, such as a refused sign-in. */
export function FormAlert({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-md border border-pagsubay-red-600/30 bg-pagsubay-red-600/5 px-3 py-2.5 text-sm leading-snug text-pagsubay-red-700"
    >
      <CircleAlert className="mt-px size-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0">{children}</p>
    </div>
  );
}

/** A label above its control, then a hint, or the error in the hint's place. */
export function FormField({
  id,
  label,
  hint,
  error,
  className,
  children,
}: {
  /** The id of the control the label names. */
  id: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-pagsubay-slate-700">
        {label}
      </label>
      {children}
      {error ? (
        <FieldError id={errorIdFor(id)}>{error}</FieldError>
      ) : hint ? (
        <p id={hintIdFor(id)} className="text-xs leading-snug text-pagsubay-slate-600">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type TextFieldProps = React.ComponentProps<"input"> & {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  /** A button inside the input's right edge, such as PasswordToggle. */
  action?: React.ReactNode;
  /** Classes for the field's wrapper; className goes to the input. */
  fieldClassName?: string;
};

/** A labelled 40px text input, tied to its hint and error for screen readers. */
export function TextField({
  id,
  label,
  hint,
  error,
  action,
  className,
  fieldClassName,
  ...inputProps
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <FormField id={inputId} label={label} hint={hint} error={error} className={fieldClassName}>
      <div className="relative">
        <input
          {...inputProps}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorIdFor(inputId) : hint ? hintIdFor(inputId) : undefined}
          className={cn(inputClassName, action ? "pr-11" : null, className)}
        />
        {action}
      </div>
    </FormField>
  );
}

/**
 * Shows or hides the password in the input it controls. Its name stays the
 * same and aria-pressed carries the state, so a screen reader says "Show
 * password, toggle button, pressed" while the password is visible.
 */
export function PasswordToggle({
  shown,
  onToggle,
  controls,
  label = "Show password",
}: {
  shown: boolean;
  onToggle: () => void;
  /** The id of the password input. */
  controls: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={shown}
      aria-controls={controls}
      className="group absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-md text-pagsubay-slate-600 outline-hidden"
    >
      <span className="grid size-8 place-items-center rounded-md transition-colors duration-150 ease-out group-hover:bg-pagsubay-slate-100 group-hover:text-pagsubay-slate-900 group-focus-visible:outline-2 group-focus-visible:outline-pagsubay-sky-600 group-active:bg-pagsubay-slate-200 motion-reduce:transition-none">
        {shown ? (
          <EyeOff className="size-4.5" aria-hidden="true" />
        ) : (
          <Eye className="size-4.5" aria-hidden="true" />
        )}
      </span>
    </button>
  );
}
