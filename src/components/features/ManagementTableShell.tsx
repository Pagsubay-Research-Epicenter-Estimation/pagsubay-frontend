"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SearchBar from "@/components/features/searchbar";
import FilterTracker from "@/components/features/filtertracker";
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

type ManagementTableShellProps = {
  columns: string[];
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
  children: ReactNode;
};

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
}: ManagementTableShellProps) {
  return (
    <div className="flex min-h-0 flex-1 w-full flex-col overflow-hidden rounded-[15px] bg-white shadow-md">
      <div className="relative z-40 flex overflow-visible gap-8 bg-pagsubay-sky-600 px-6 py-4">
        <SearchBar
          type="filter"
          value={searchValue}
          onChange={onSearchChange}
        />

        <FilterTracker />
      </div>

      <div className="flex min-h-0 flex-1 w-full flex-col">
        <Table className="w-full table-fixed">
          <TableHeader>
            <TableRow className="border-0 bg-pagsubay-sky-800 hover:bg-pagsubay-sky-800">
              {columns.map((column) => (
                <TableHead
                  key={column}
                  className="h-10 px-4 text-sm font-semibold text-white"
                >
                  {column}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
        </Table>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <Table className="w-full table-fixed">
            <TableBody>{children}</TableBody>
          </Table>
        </div>
      </div>

      <div className="flex items-center justify-end gap-4 border-t border-slate-100 px-6 py-3">
        <Select
          value={String(rowsPerPage)}
          onValueChange={(value) => onRowsPerPageChange(Number(value))}
        >
          <SelectTrigger className="h-10 w-44 rounded-full border border-slate-300 bg-white px-4 text-sm text-slate-700 shadow-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {rowsPerPageOptions.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option} per page
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <span className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 shadow-sm">
            {rangeLabel}
          </span>
          <div className="flex items-center divide-x divide-slate-300 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
            <button
              type="button"
              onClick={onPreviousPage}
              disabled={!canPreviousPage}
              aria-label="Previous page"
              className="p-2 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={onNextPage}
              disabled={!canNextPage}
              aria-label="Next page"
              className="p-2 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ManagementTableMessageRow({
  colSpan,
  children,
}: {
  colSpan: number;
  children: ReactNode;
}) {
  return (
    <TableRow className="h-10 border-b border-slate-100">
      <TableCell
        colSpan={colSpan}
        className="px-4 text-center text-sm text-slate-500"
      >
        {children}
      </TableCell>
    </TableRow>
  );
}
