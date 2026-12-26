import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A dropdown's body. It opens to its content's height by growing a one-row
 * grid from 0fr to 1fr, and closes quicker than it opens; under reduced
 * motion it only fades. Closed, it is inert, so its content can't be tabbed
 * to or read out.
 */
export function Disclosure({
  id,
  isOpen,
  children,
}: {
  id: string;
  isOpen: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      inert={!isOpen}
      className={cn(
        "grid ease-out transition-[grid-template-rows] motion-reduce:transition-none",
        isOpen ? "grid-rows-[1fr] duration-200" : "grid-rows-[0fr] duration-150",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          className={cn(
            "transition-opacity ease-out",
            isOpen ? "opacity-100 duration-200" : "opacity-0 duration-100",
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** A dropdown's arrow: pointing right while closed, down while open. */
export function DisclosureChevron({ isOpen, className }: { isOpen: boolean; className?: string }) {
  return (
    <ChevronRight
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none",
        isOpen && "rotate-90",
        className,
      )}
    />
  );
}
