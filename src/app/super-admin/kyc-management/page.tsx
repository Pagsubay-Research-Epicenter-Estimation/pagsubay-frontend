"use client";

import React, { useMemo, useState } from "react";
import { HiOutlineUserAdd } from "react-icons/hi";
import PageHeader from "@/components/shared/pageHeader";
import ManagementTableShell, {
  ManagementTableMessageRow,
} from "@/components/features/ManagementTableShell";
import ReviewKYCDocumentBtn from "@/components/features/ReviewKYCDocumentBtn";
import InviteUserButton from "@/components/features/inviteuserbutton";
import { useUser } from "@/lib/queries/auth-queries";
import { TableCell, TableRow } from "@/components/ui/table";

type ResearcherRecord = {
  id: string;
  lastName: string;
  firstName: string;
  email: string;
  jobTitle: string;
  organization: string;
};

const ROW_HEIGHT_CLASS = "h-10";
const ROWS_PER_PAGE_OPTIONS = [10, 15, 25];
const TABLE_HEADERS = [
  "Last Name",
  "First Name",
  "Email",
  "Job Title",
  "Organization",
  "Review / Approval",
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
    totalCount === 0 ? "0-0 of 0" : `${startIndex + 1}-${endIndex} of ${totalCount}`;
  const paginatedRows = filteredRows.slice(startIndex, startIndex + rowsPerPage);

  return (
    <div className="flex h-full min-h-0 flex-col gap-6 pt-2">
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          title="KYC Management Page"
          description="Manage KYC submissions"
          icon={HiOutlineUserAdd}
        />

        <div className="pt-16">
          <InviteUserButton />
        </div>
      </div>

      <ManagementTableShell
        columns={TABLE_HEADERS}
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
      >
        {isAdminLoading ? (
          <ManagementTableMessageRow colSpan={TABLE_HEADERS.length}>
            Verifying admin session authorization...
          </ManagementTableMessageRow>
        ) : paginatedRows.length > 0 ? (
          paginatedRows.map((row) => (
            <TableRow
              key={row.id}
              className={`${ROW_HEIGHT_CLASS} border-b border-slate-100 hover:bg-slate-50`}
            >
              <TableCell className="px-4 text-sm text-slate-800">
                {row.lastName}
              </TableCell>
              <TableCell className="px-4 text-sm text-slate-800">
                {row.firstName}
              </TableCell>
              <TableCell className="px-4 text-sm text-slate-800">
                {row.email}
              </TableCell>
              <TableCell className="px-4 text-sm text-slate-800">
                {row.jobTitle}
              </TableCell>
              <TableCell className="px-4 text-sm text-slate-800">
                {row.organization}
              </TableCell>
              <TableCell className="px-4 text-center">
                <ReviewKYCDocumentBtn />
              </TableCell>
            </TableRow>
          ))
        ) : (
          <ManagementTableMessageRow colSpan={TABLE_HEADERS.length}>
            No KYC submissions found.
          </ManagementTableMessageRow>
        )}
      </ManagementTableShell>
    </div>
  );
}
