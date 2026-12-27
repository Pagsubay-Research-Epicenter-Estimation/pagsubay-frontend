"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import SearchBar, { FilterButton } from "@/components/features/searchbar";
import FilterTracker, { AppliedFilters, type AppliedFilter } from "@/components/features/filtertracker";
import { iconButton, selectTrigger } from "@/components/features/managementUi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

/** A column heading; right-align the actions column. className pins one, say. */
export type ManagementTableColumn =
  | string
  | { label: string; align?: "left" | "right"; className?: string };

type ManagementTableShellProps = {
  columns: ManagementTableColumn[];
  searchValue: string;
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  rowsPerPage: number;
  rowsPerPageOptions: number[];
  onRowsPerPageChange: (rowsPerPage: number) => void;
  rangeLabel: string;
  canPreviousPage: boolean;
  canNextPage: boolean;
  onPreviousPage: () => void;
  onNextPage: () => void;
  /** The table rows. */
  children: ReactNode;
  /** Defaults to User Management's filters. Other queues supply their own state. */
  filters?: { panel: ReactNode; applied: AppliedFilter[] };
  /** The table's accessible name, such as "Users". */
  label?: string;
  searchLabel?: string;
  searchPlaceholder?: string;
  /** A full-width note between the toolbar and the table. */
  notice?: ReactNode;
  /**
   * Shown in place of the rows: an error or an empty result. It sits under
   * the table, so on a phone it stays in view while the table scrolls.
   */
  message?: ReactNode;
  /** True while the rows load. */
  isBusy?: boolean;
  /**
   * Extra classes for the table, such as a minimum width. Without one, the
   * columns' content sets it; a narrower card scrolls the table sideways.
   */
  tableClassName?: string;
};

/** A body row of a management table. */
export const managementRowClass =
  "border-b border-pagsubay-slate-200 transition-colors duration-150 hover:bg-pagsubay-slate-50 motion-reduce:transition-none";

/** A cell holding a control or a chip: kept on one line. */
export const managementCellClass = "px-4 py-2.5 text-sm text-pagsubay-slate-700";

/**
 * A cell holding text: it wraps rather than running into the next column,
 * except while the table scrolls sideways, when wrapping would only make
 * rows uneven.
 */
export const managementTextCellClass = cn(
  managementCellClass,
  "whitespace-normal break-words in-data-overflows:whitespace-nowrap",
);

/**
 * A page pins its action columns to the table's right edge while the table
 * scrolls sideways (the shell sets data-overflows then). The head and body
 * cells get their own ground, to hide what scrolls beneath them (a body
 * cell's row needs the group class); the first pinned column also gets a
 * hairline and shadow on its left edge. Each page sets the right offsets.
 */
export const pinnedHeadClass = "in-data-overflows:sticky in-data-overflows:bg-pagsubay-slate-50";
export const pinnedBodyCellClass =
  "in-data-overflows:sticky in-data-overflows:bg-white in-data-overflows:group-hover:bg-pagsubay-slate-50 transition-colors duration-150 motion-reduce:transition-none";
export const pinnedEdgeClass = "in-data-overflows:shadow-pinned-edge";

/**
 * The same from 640px only, for a column that scrolls with the data on a
 * phone, where pinning it too would leave the data a sliver to scroll in.
 */
export const pinnedHeadFromSmClass =
  "sm:in-data-overflows:sticky sm:in-data-overflows:bg-pagsubay-slate-50";
export const pinnedBodyCellFromSmClass =
  "sm:in-data-overflows:sticky sm:in-data-overflows:bg-white sm:in-data-overflows:group-hover:bg-pagsubay-slate-50 transition-colors duration-150 motion-reduce:transition-none";

/**
 * The User and KYC Management table: a white card with a search toolbar,
 * the table (slate-50 heading row) and a pager.
 */
export default function ManagementTableShell({
  columns,
  searchValue,
  onSearchChange,
  rowsPerPage,
  rowsPerPageOptions,
  onRowsPerPageChange,
  rangeLabel,
  canPreviousPage,
  canNextPage,
  onPreviousPage,
  onNextPage,
  children,
  filters,
  label,
  searchLabel,
  searchPlaceholder,
  notice,
  message,
  isBusy = false,
  tableClassName,
}: ManagementTableShellProps) {
  const rowsPerPageId = useId();
  const tableAreaRef = useRef<HTMLDivElement>(null);
  const overflows = useSidewaysOverflow(tableAreaRef);

  return (
    <div className="rounded-md border border-pagsubay-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-pagsubay-slate-200 p-3 sm:px-4">
        <SearchBar
          filterButton={filters && (
            <FilterButton activeCount={filters.applied.length}>{filters.panel}</FilterButton>
          )}
          value={searchValue}
          onChange={onSearchChange}
          label={searchLabel}
          placeholder={searchPlaceholder}
        />
        {filters ? <AppliedFilters appliedFilters={filters.applied} /> : <FilterTracker />}
      </div>

      {notice}

      {overflows ? (
        <p className="flex items-center gap-1.5 border-b border-pagsubay-slate-200 px-3 py-2 text-xs text-pagsubay-slate-600 sm:px-4">
          <MoveHorizontal className="size-3.5 shrink-0" aria-hidden="true" />
          Scroll the table sideways to see every column.
        </p>
      ) : null}

      {/* shadcn's Table wraps the table in a sideways-scrolling container.
          data-overflows lets a page pin its last columns while it scrolls. */}
      <div ref={tableAreaRef} data-overflows={overflows || undefined}>
        <Table
          aria-label={label}
          aria-busy={isBusy || undefined}
          className={tableClassName}
        >
          <TableHeader>
            <TableRow className="border-b border-pagsubay-slate-200 bg-pagsubay-slate-50 hover:bg-pagsubay-slate-50">
              {columns.map((column) => {
                const { label: heading, align = "left", className } =
                  typeof column === "string" ? { label: column } : column;
                return (
                  <TableHead
                    key={heading}
                    scope="col"
                    className={cn(
                      "h-10 px-4 text-xs font-semibold uppercase tracking-[0.04em] text-pagsubay-slate-600",
                      align === "right" && "text-right",
                      className,
                    )}
                  >
                    {heading}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          {message ? null : <TableBody>{children}</TableBody>}
        </Table>
      </div>

      {message ? <div className="px-4 py-10">{message}</div> : null}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-pagsubay-slate-200 p-3 sm:px-4">
        <div className="flex items-center gap-2">
          <label htmlFor={rowsPerPageId} className="text-sm text-pagsubay-slate-700">
            Rows per page
          </label>
          <Select
            value={String(rowsPerPage)}
            onValueChange={(value) => onRowsPerPageChange(Number(value))}
          >
            <SelectTrigger id={rowsPerPageId} className={cn(selectTrigger, "w-20 tabular-nums")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {rowsPerPageOptions.map((option) => (
                <SelectItem key={option} value={String(option)} className="tabular-nums">
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <p role="status" className="text-sm tabular-nums text-pagsubay-slate-700">
            {rangeLabel}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPreviousPage}
              disabled={!canPreviousPage}
              aria-label="Previous page"
              className={iconButton}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNextPage}
              disabled={!canNextPage}
              aria-label="Next page"
              className={iconButton}
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * True while the table is wider than its card (on phones, and beside the
 * sidebar on narrower desktops), so the card shows a hint that it scrolls
 * sideways. It watches shadcn's container inside the given area.
 */
function useSidewaysOverflow(areaRef: React.RefObject<HTMLDivElement | null>) {
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const container = areaRef.current?.querySelector<HTMLElement>('[data-slot="table-container"]');
    if (!container) return;
    const check = () => setOverflows(container.scrollWidth > container.clientWidth + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(container);
    if (container.firstElementChild) observer.observe(container.firstElementChild);
    return () => observer.disconnect();
  }, [areaRef]);

  return overflows;
}

/** A plain-language note above the rows, such as a sample-data notice. */
export function ManagementTableNotice({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5 border-b border-pagsubay-sky-200 bg-pagsubay-sky-50 px-3 py-2.5 text-sm text-pagsubay-slate-800 sm:px-4">
      <span className="mt-0.5 shrink-0 text-pagsubay-sky-700 [&_svg]:size-4" aria-hidden="true">
        {icon}
      </span>
      <p>{children}</p>
    </div>
  );
}

/** An empty result, for the shell's message slot. */
export function ManagementTableMessage({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div role="status" className="mx-auto flex max-w-md flex-col items-center gap-1 text-center">
      <p className="text-sm font-semibold text-pagsubay-slate-900">{title}</p>
      {children ? <p className="text-sm text-pagsubay-slate-600">{children}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

const SKELETON_WIDTHS = ["w-24", "w-20", "w-28", "w-12", "w-36", "w-32", "w-16", "w-20"];

/** Placeholder rows while the data loads, the height of real rows. */
export function ManagementTableSkeletonRows({
  columnCount,
  rowCount = 5,
  label,
}: {
  columnCount: number;
  rowCount?: number;
  /** Read out in place of the bars, such as "Loading users…". */
  label: string;
}) {
  return (
    <>
      {Array.from({ length: rowCount }, (_, row) => (
        <TableRow key={row} className="border-b border-pagsubay-slate-200 hover:bg-transparent">
          {Array.from({ length: columnCount }, (_, column) => (
            <TableCell key={column} className="px-4 py-5">
              {row === 0 && column === 0 ? <span className="sr-only">{label}</span> : null}
              <span
                aria-hidden="true"
                className={cn(
                  "block h-3 animate-pulse rounded bg-pagsubay-slate-200 motion-reduce:animate-none",
                  SKELETON_WIDTHS[column % SKELETON_WIDTHS.length],
                  row % 2 === 1 && "opacity-70",
                )}
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}
