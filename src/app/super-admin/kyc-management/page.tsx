"use client";

import React, { useMemo, useState } from "react";
import { Info } from "lucide-react";
import PageHeader from "@/components/shared/pageHeader";
import ManagementTableShell, {
  ManagementTableMessage,
  ManagementTableNotice,
  ManagementTableSkeletonRows,
  managementCellClass,
  managementRowClass,
  managementTextCellClass,
  pinnedBodyCellClass,
  pinnedEdgeClass,
  pinnedHeadClass,
  type ManagementTableColumn,
} from "@/components/features/ManagementTableShell";
import ReviewKYCDocumentBtn from "@/components/features/ReviewKYCDocumentBtn";
import InviteUserButton from "@/components/features/inviteuserbutton";
import { useUser } from "@/lib/queries/auth-queries";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type ResearcherRecord = {
  id: string;
  lastName: string;
  firstName: string;
  email: string;
  jobTitle: string;
  organization: string;
};

const ROWS_PER_PAGE_OPTIONS = [10, 15, 25];
/** While the table scrolls sideways, the review column stays pinned to its right edge. */
const PIN_REVIEW = cn("in-data-overflows:right-0", pinnedEdgeClass);

const TABLE_HEADERS: ManagementTableColumn[] = [
  "Last Name",
  "First Name",
  "Email",
  "Job Title",
  "Organization",
  { label: "Review / Approval", align: "right", className: cn(pinnedHeadClass, PIN_REVIEW) },
];

const SAMPLE_ROWS: ResearcherRecord[] = [
  {
    id: "1",
    lastName: "Dela Cruz",
    firstName: "Juan",
    email: "JDelaCruz@gmail.com",
    jobTitle: "Researcher",
    organization: "PHIVOLCS",
  },
  {
    id: "2",
    lastName: "Dela Cruz",
    firstName: "Juan",
    email: "JDelaCruz@gmail.com",
    jobTitle: "Researcher",
    organization: "PHIVOLCS",
  },
  {
    id: "3",
    lastName: "Dela Cruz",
    firstName: "Juan",
    email: "JDelaCruz@gmail.com",
    jobTitle: "Researcher",
    organization: "PHIVOLCS",
  },
  {
    id: "4",
    lastName: "Dela Cruz",
    firstName: "Juan",
    email: "JDelaCruz@gmail.com",
    jobTitle: "Researcher",
    organization: "PHIVOLCS",
  },
];

function filterKycRows(rows: ResearcherRecord[], search: string) {
  const query = search.trim().toLowerCase();
  if (!query) return rows;

  return rows.filter((row) =>
    [
      row.lastName,
      row.firstName,
      row.email,
      row.jobTitle,
      row.organization,
    ].some((value) => value.toLowerCase().includes(query)),
  );
}

export default function SuperAdminKycPage() {
  const { isLoading: isAdminLoading } = useUser();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const filteredRows = useMemo(
    () => filterKycRows(SAMPLE_ROWS, searchQuery),
    [searchQuery],
  );

  const totalCount = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / rowsPerPage));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalCount);
  const rangeLabel =
    totalCount === 0 ? "0 of 0" : `${startIndex + 1}–${endIndex} of ${totalCount}`;
  const paginatedRows = filteredRows.slice(startIndex, startIndex + rowsPerPage);

  const message =
    !isAdminLoading && paginatedRows.length === 0 ? (
      searchQuery.trim() ? (
        <ManagementTableMessage title="No KYC submissions match your search." />
      ) : (
        <ManagementTableMessage title="No KYC submissions found." />
      )
    ) : undefined;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="KYC Management"
        description="Manage KYC submissions"
        actions={<InviteUserButton />}
      />

      <ManagementTableShell
        label="KYC submissions"
        columns={TABLE_HEADERS}
        // The filters act on User Management's list, not on these rows.
        showFilters={false}
        searchLabel="Search KYC submissions"
        searchPlaceholder="Search submissions"
        notice={
          <ManagementTableNotice icon={<Info />}>
            <strong className="font-semibold">Sample data:</strong> KYC submissions
            aren&apos;t connected yet. These rows are examples, not real applicants.
          </ManagementTableNotice>
        }
        searchValue={searchQuery}
        onSearchChange={(e) => {
          setSearchQuery(e.target.value);
          setPage(1);
        }}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
        onRowsPerPageChange={(value) => {
          setRowsPerPage(value);
          setPage(1);
        }}
        rangeLabel={rangeLabel}
        canPreviousPage={currentPage > 1}
        canNextPage={currentPage < totalPages}
        onPreviousPage={() => setPage((p) => Math.max(1, p - 1))}
        onNextPage={() => setPage((p) => Math.min(totalPages, p + 1))}
        isBusy={isAdminLoading}
        message={message}
      >
        {isAdminLoading ? (
          <ManagementTableSkeletonRows
            columnCount={TABLE_HEADERS.length}
            rowCount={4}
            label="Checking your session…"
          />
        ) : (
          paginatedRows.map((row) => (
            <TableRow key={row.id} className={cn(managementRowClass, "group")}>
              <TableCell className={cn(managementTextCellClass, "min-w-32 font-medium text-pagsubay-slate-900")}>
                {row.lastName}
              </TableCell>
              <TableCell className={cn(managementTextCellClass, "min-w-28 text-pagsubay-slate-900")}>
                {row.firstName}
              </TableCell>
              <TableCell className={managementCellClass}>
                {/* One line; a very long address is cut, and shown whole on hover. */}
                <span className="block max-w-72 truncate" title={row.email}>
                  {row.email}
                </span>
              </TableCell>
              <TableCell className={cn(managementTextCellClass, "min-w-40")}>
                {row.jobTitle}
              </TableCell>
              <TableCell className={cn(managementTextCellClass, "min-w-40")}>
                {row.organization}
              </TableCell>
              <TableCell className={cn(managementCellClass, pinnedBodyCellClass, PIN_REVIEW, "text-right")}>
                <ReviewKYCDocumentBtn applicantName={`${row.firstName} ${row.lastName}`} />
              </TableCell>
            </TableRow>
          ))
        )}
      </ManagementTableShell>
    </div>
  );
}
