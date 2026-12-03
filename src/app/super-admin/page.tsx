"use client";

import React, { useMemo, useState } from "react";
import PageHeader from "@/components/shared/pageHeader";
import ViewDocumentsButton from "@/components/features/ViewDocumentsButton";
import ManageUserButton from "@/components/features/ManageUserButton";
import ViewDocumentModal from "@/components/features/ViewDocumentModal";
import ManageUserModal from "@/components/features/ManageUserModal";
import ManagementTableShell, {
  ManagementTableMessageRow,
} from "@/components/features/ManagementTableShell";
import { TableCell, TableRow } from "@/components/ui/table";

import { HiOutlineUserGroup } from "react-icons/hi";
import { useUsers } from "@/lib/queries/user-queries";
import type { ManagedUser } from "@/lib/types/user";
import { useUserFilterStore } from "@/stores/useFilterStore";

import { cn } from "@/lib/utils";

const ROW_HEIGHT_CLASS = "h-10";
const ROWS_PER_PAGE_OPTIONS = [10, 15, 25];
const TABLE_HEADERS = [
  "Last Name",
  "First Name",
  "KYC Documents",
  "Role",
  "Job Title",
  "Organization",
  "Status",
  "Manage",
];

function getStatusClassName(status: ManagedUser["status"]) {
  switch (status) {
    case "Pending":
      return "text-slate-400";
    case "Suspended":
      return "text-red-600";
    default:
      return "text-slate-800";
  }
}

function filterAndSortUsers(
  users: ManagedUser[],
  search: string,
  lastNameSort: "Ascending" | "Descending" | null,
  firstNameSort: "Ascending" | "Descending" | null,
  roles: ("User" | "Admin")[],
  statuses: ("Active" | "Pending" | "Suspended")[],
) {
  const query = search.trim().toLowerCase();

  let result = users.filter((user) => {
    const matchesSearch =
      !query ||
      user.lastName.toLowerCase().includes(query) ||
      user.firstName.toLowerCase().includes(query) ||
      user.role.toLowerCase().includes(query) ||
      user.jobTitle.toLowerCase().includes(query) ||
      user.organization.toLowerCase().includes(query) ||
      user.status.toLowerCase().includes(query);

    const matchesRole = roles.length === 0 || roles.includes(user.role);
    const matchesStatus =
      statuses.length === 0 || statuses.includes(user.status);

    return matchesSearch && matchesRole && matchesStatus;
  });

  if (lastNameSort) {
    result = [...result].sort((a, b) => {
      const cmp = a.lastName.localeCompare(b.lastName);
      return lastNameSort === "Ascending" ? cmp : -cmp;
    });
  } else if (firstNameSort) {
    result = [...result].sort((a, b) => {
      const cmp = a.firstName.localeCompare(b.firstName);
      return firstNameSort === "Ascending" ? cmp : -cmp;
    });
  }

  return result;
}

function UserRow({
  user,
  index,
  onViewDocuments,
  onManageUser,
}: {
  user: ManagedUser | null;
  index: number;
  onViewDocuments: (userId: string) => void;
  onManageUser: (userId: string) => void;
}) {
  return (
    <TableRow
      key={user?.id ?? `empty-${index}`}
      className={cn(
        "border-b border-slate-100",
        ROW_HEIGHT_CLASS,
        user && "hover:bg-slate-50",
      )}
    >
      {user ? (
        <>
          <TableCell className="px-4 text-sm text-slate-800">
            {user.lastName}
          </TableCell>
          <TableCell className="px-4 text-sm text-slate-800">
            {user.firstName}
          </TableCell>
          <TableCell className="px-4">
            <ViewDocumentsButton userId={user.id} onClick={onViewDocuments} />
          </TableCell>
          <TableCell className="px-4 text-sm text-slate-800">
            {user.role}
          </TableCell>
          <TableCell className="px-4 text-sm text-slate-800">
            {user.jobTitle}
          </TableCell>
          <TableCell className="px-4 text-sm text-slate-800">
            {user.organization}
          </TableCell>
          <TableCell
            className={cn(
              "px-4 text-sm font-medium",
              getStatusClassName(user.status),
            )}
          >
            {user.status}
          </TableCell>
          <TableCell className="px-4">
            <ManageUserButton userId={user.id} onClick={onManageUser} />
          </TableCell>
        </>
      ) : (
        Array.from({ length: 8 }).map((_, cellIndex) => (
          <TableCell key={cellIndex} className="px-4">
            {"\u00A0"}
          </TableCell>
        ))
      )}
    </TableRow>
  );
}

export default function UserManagementPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [viewDocumentsUser, setViewDocumentsUser] =
    useState<ManagedUser | null>(null);
  const [manageUserId, setManageUserId] = useState<string | null>(null);

  const { data: users = [], isLoading } = useUsers();
  const { lastNameSort, firstNameSort, roles, statuses } = useUserFilterStore();

  const filteredUsers = useMemo(
    () =>
      filterAndSortUsers(
        users,
        search,
        lastNameSort,
        firstNameSort,
        roles,
        statuses,
      ),
    [users, search, lastNameSort, firstNameSort, roles, statuses],
  );

  const totalCount = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / rowsPerPage));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalCount);
  const rangeLabel =
    totalCount === 0
      ? "0-0 of 0"
      : `${startIndex + 1}-${endIndex} of ${totalCount}`;
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + rowsPerPage,
  );
  const tableRows = Array.from(
    { length: rowsPerPage },
    (_, index) => paginatedUsers[index] ?? null,
  );

  const handleViewDocuments = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) setViewDocumentsUser(user);
  };

  const handleManageUser = (userId: string) => {
    setManageUserId(userId);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-6 pt-2">
      <div className="flex items-start justify-between gap-6">
        <PageHeader
          title="User Management"
          description="Create, edit, and deactivate user accounts"
          icon={HiOutlineUserGroup}
        />
      </div>

      <ManagementTableShell
        columns={TABLE_HEADERS}
        searchValue={search}
        onSearchChange={(e) => {
          setSearch(e.target.value);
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
        {isLoading ? (
          <ManagementTableMessageRow colSpan={TABLE_HEADERS.length}>
            Loading users...
          </ManagementTableMessageRow>
        ) : tableRows.length > 0 ? (
          tableRows.map((user, index) => (
            <UserRow
              key={user?.id ?? `empty-${index}`}
              user={user}
              index={index}
              onViewDocuments={handleViewDocuments}
              onManageUser={handleManageUser}
            />
          ))
        ) : (
          <ManagementTableMessageRow colSpan={TABLE_HEADERS.length}>
            No users found.
          </ManagementTableMessageRow>
        )}
      </ManagementTableShell>

      {viewDocumentsUser && (
        <ViewDocumentModal
          user={viewDocumentsUser}
          onClose={() => setViewDocumentsUser(null)}
        />
      )}

      {manageUserId && (
        <ManageUserModal
          key={manageUserId}
          userId={manageUserId}
          onClose={() => setManageUserId(null)}
        />
      )}
    </div>
  );
}
