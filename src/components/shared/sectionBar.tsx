import { ArrowLeft, PanelBottomClose, PanelRightClose } from "lucide-react";
import { cn } from "@/lib/utils";

/** A bar's label: small bold capitals, centred, on the panel's own white. */
const LABEL =
  "flex shrink-0 items-center justify-center gap-2 px-3 text-[13px] font-bold uppercase tracking-[0.06em] text-pagsubay-slate-800";

/** A button at one end of a title bar: a slate wash under the pointer, darker on the press. */
const BAR_BUTTON =
  "absolute inset-y-0 flex items-center text-pagsubay-slate-700 transition-colors duration-150 hover:bg-pagsubay-slate-100 hover:text-pagsubay-slate-900 active:bg-pagsubay-slate-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pagsubay-sky-600 motion-reduce:transition-none";

export type BarAction = { label: string; onClick: React.MouseEventHandler<HTMLButtonElement> };
/** Hides the panel a bar heads; `controls` is that panel's id. */
export type PanelCloseAction = BarAction & { controls: string };

/**
 * The label that heads each group in the right-hand panel, as
 * HazardHunterPH's panels do, drawn without a fill: hairlines above and
 * below mark it out, across the panel's full width. A panel's title bar is
 * taller, 56px from 1024px so that its line carries on the top bar's, and
 * keeps just the line under it. It can carry a Back button at its left end,
 * which leads one step up (from a report back to the list, say), and at its
 * right end a button that tucks the panel away: to the right on a wide
 * screen, down under the map on a narrow one.
 */
export function SectionBar({
  id,
  children,
  className,
  back,
  close,
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
  back?: BarAction;
  close?: PanelCloseAction;
}) {
  if (!back && !close) {
    return (
      <h2 id={id} className={cn(LABEL, "h-9 border-y border-pagsubay-slate-200", className)}>
        {children}
      </h2>
    );
  }

  return (
    <div className={cn("relative border-b border-pagsubay-slate-200", className)}>
      {/* Padded alike on both sides, so the label stays centred clear of the buttons. */}
      <h2 id={id} className={cn(LABEL, "h-11 lg:h-14", back ? "px-20" : "px-12")}>
        {children}
      </h2>
      {back ? (
        <button
          type="button"
          onClick={back.onClick}
          aria-label={back.label}
          title={back.label}
          className={cn(BAR_BUTTON, "left-0 gap-1.5 pl-2.5 pr-3 text-[13px] font-semibold")}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </button>
      ) : null}
      {close ? (
        <button
          type="button"
          onClick={close.onClick}
          aria-label={close.label}
          title={close.label}
          aria-controls={close.controls}
          aria-expanded="true"
          className={cn(BAR_BUTTON, "right-0 w-12 justify-center text-pagsubay-slate-600")}
        >
          <PanelRightClose className="size-4.5 max-lg:hidden" aria-hidden="true" />
          <PanelBottomClose className="size-4.5 lg:hidden" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
