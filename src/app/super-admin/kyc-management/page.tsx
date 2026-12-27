"use client";

import { useMemo, useRef, useState } from "react";
import PageHeader from "@/components/shared/pageHeader";
import ManagementTableShell, {
  ManagementTableMessage,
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
import KYCReviewDialog from "@/components/features/KYCReviewDialog";
import { emptyKycFilters, filterApplications, kycFilterControls } from "@/components/features/KYCFilters";
import { ErrorNotice } from "@/components/features/managementUi";
import { usePendingVerifications } from "@/lib/queries/kyc-queries";
import type { KycApplicant } from "@/lib/types/kyc";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type Review = { applicant: KycApplicant; trigger: HTMLButtonElement; index: number };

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

export default function SuperAdminKycPage() {
  const { data: rows = [], isPending, isError, isFetching, refetch } = usePendingVerifications();
  const [review, setReview] = useState<Review | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useState(emptyKycFilters);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const filteredRows = useMemo(
    () => filterApplications(rows, searchQuery, filters),
    [rows, searchQuery, filters],
  );

  const totalCount = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / rowsPerPage));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalCount);
  const rangeLabel =
    totalCount === 0 ? "0 of 0" : `${startIndex + 1}–${endIndex} of ${totalCount}`;
  const paginatedRows = filteredRows.slice(startIndex, startIndex + rowsPerPage);

  const failure = (
    <ErrorNotice
      title="Couldn't load the applications."
      onRetry={() => void refetch()}
      isRetrying={isFetching}
      className="mx-auto max-w-md"
    />
  );
  const message = isError && !rows.length ? failure
    : !isPending && !rows.length ? <ManagementTableMessage title="No applications to review" />
    : !isPending && !totalCount ? (
      <ManagementTableMessage title="No applications match your search or filters.">
        Clear the search or remove a filter above.
      </ManagementTableMessage>
    ) : undefined;

  function returnFocus({ trigger, index }: Review) {
    if (trigger.isConnected) return trigger.focus();
    // After a decision the original row is gone. Keep the reviewer at the same position.
    const buttons = pageRef.current?.querySelectorAll<HTMLButtonElement>("[data-kyc-review]");
    if (buttons?.length) buttons[Math.min(index, buttons.length - 1)].focus();
    else pageRef.current?.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
  }

  return (
    <div ref={pageRef} className="flex flex-col gap-5">
      <PageHeader
        title="KYC Management"
        description="Manage KYC submissions"
        actions={<InviteUserButton />}
      />

      <ManagementTableShell
        label="KYC submissions"
        columns={TABLE_HEADERS}
        filters={kycFilterControls(rows, filters, (next) => {
          setFilters(next);
          setPage(1);
        })}
        searchLabel="Search KYC submissions"
        searchPlaceholder="Search submissions"
        notice={isError && rows.length > 0 ? <div className="p-3">{failure}</div> : undefined}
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
        onPreviousPage={() => setPage(currentPage - 1)}
        onNextPage={() => setPage(currentPage + 1)}
        isBusy={isFetching}
        message={message}
      >
        {isPending ? (
          <ManagementTableSkeletonRows
            columnCount={TABLE_HEADERS.length}
            rowCount={4}
            label="Loading applications…"
          />
        ) : (
          paginatedRows.map((row, index) => (
            <TableRow key={row.verificationId} className={cn(managementRowClass, "group")}>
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
                {row.jobTitle || "—"}
              </TableCell>
              <TableCell className={cn(managementTextCellClass, "min-w-40")}>
                {row.organization || "—"}
              </TableCell>
              <TableCell className={cn(managementCellClass, pinnedBodyCellClass, PIN_REVIEW, "text-right")}>
                <ReviewKYCDocumentBtn
                  applicantName={`${row.firstName} ${row.lastName}`}
                  onReview={(trigger) => setReview({ applicant: row, trigger, index })}
                />
              </TableCell>
            </TableRow>
          ))
        )}
      </ManagementTableShell>

      {/* Keep the success dialog mounted even when the applicant leaves the queue. */}
      {review && (
        <KYCReviewDialog
          applicant={review.applicant}
          onClose={() => setReview(null)}
          onReturnFocus={() => returnFocus(review)}
        />
      )}
    </div>
  );
}
