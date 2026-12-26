"use client";

import React, { useMemo, useState } from "react";
import { Ban, Check, Clock, FileText, type LucideIcon } from "lucide-react";
import PageHeader from "@/components/shared/pageHeader";
import ViewDocumentModal from "@/components/features/ViewDocumentModal";
import ManageUserModal from "@/components/features/ManageUserModal";
import ManagementTableShell, {
  ManagementTableMessage,
  ManagementTableSkeletonRows,
  managementCellClass,
  managementRowClass,
  managementTextCellClass,
  pinnedBodyCellClass,
  pinnedBodyCellFromSmClass,
  pinnedHeadClass,
  pinnedHeadFromSmClass,
  type ManagementTableColumn,
} from "@/components/features/ManagementTableShell";
import {
  ErrorNotice,
  compactSecondaryButton,
  ghostButton,
} from "@/components/features/managementUi";
import { TableCell, TableRow } from "@/components/ui/table";

import { useUsers } from "@/lib/queries/user-queries";
import type { ManagedUser } from "@/lib/types/user";
import { useUserFilterStore } from "@/stores/useFilterStore";

import { cn } from "@/lib/utils";

const ROWS_PER_PAGE_OPTIONS = [10, 15, 25];

/**
 * While the table scrolls sideways (on phones, and beside the sidebar on
 * narrower desktops), Manage, the row's one action, stays pinned to its
 * right edge, and from 640px Status with it; on a phone Status scrolls with
 * the data, which would otherwise have a sliver of the card. Whichever is
 * the first pinned column carries the pinned edge. Manage is a fixed 112px
 * (w-28), which is where Status pins.
 */
const PIN_STATUS = "sm:in-data-overflows:right-28 sm:in-data-overflows:shadow-pinned-edge";
const PIN_MANAGE =
  "in-data-overflows:right-0 in-data-overflows:w-28 in-data-overflows:min-w-28 max-sm:in-data-overflows:shadow-pinned-edge";

const TABLE_HEADERS: ManagementTableColumn[] = [
  "Last Name",
  "First Name",
  "KYC Documents",
  "Role",
  "Job Title",
  "Organization",
  { label: "Status", className: cn(pinnedHeadFromSmClass, PIN_STATUS) },
  { label: "Manage", align: "right", className: cn(pinnedHeadClass, PIN_MANAGE) },
];

/** Each status is told by its icon and word, never by colour alone. */
const STATUS_CHIPS: Record<string, { className: string; icon: LucideIcon }> = {
  Active: {
    className: "bg-pagsubay-sky-50 text-pagsubay-sky-800 ring-pagsubay-sky-200",
    icon: Check,
  },
  Pending: {
    className: "bg-pagsubay-slate-100 text-pagsubay-slate-700 ring-pagsubay-slate-200",
    icon: Clock,
  },
  Suspended: {
    className: "bg-white text-pagsubay-red-700 ring-pagsubay-red-600/40",
    icon: Ban,
  },
};

function StatusChip({ status }: { status: ManagedUser["status"] }) {
  const chip = STATUS_CHIPS[status];
  const Icon = chip?.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full py-0.5 pl-1.5 pr-2 text-xs font-semibold ring-1 ring-inset",
        chip?.className ?? "bg-pagsubay-slate-100 text-pagsubay-slate-700 ring-pagsubay-slate-200",
      )}
    >
      {Icon ? <Icon className="size-3.5" strokeWidth={2.5} aria-hidden="true" /> : null}
      {status}
    </span>
  );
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
  onViewDocuments,
  onManageUser,
}: {
  user: ManagedUser;
  onViewDocuments: (userId: string) => void;
  onManageUser: (userId: string) => void;
}) {
  const name = `${user.firstName} ${user.lastName}`;

  return (
    <TableRow className={cn(managementRowClass, "group")}>
      <TableCell className={cn(managementTextCellClass, "min-w-32 font-medium text-pagsubay-slate-900")}>
        {user.lastName}
      </TableCell>
      <TableCell className={cn(managementTextCellClass, "min-w-28 text-pagsubay-slate-900")}>
        {user.firstName}
      </TableCell>
      <TableCell className={managementCellClass}>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => onViewDocuments(user.id)}
          className={cn(ghostButton, "-ml-2")}
        >
          <FileText className="size-4" aria-hidden="true" />
          View documents
          <span className="sr-only"> for {name}</span>
        </button>
      </TableCell>
      <TableCell className={managementTextCellClass}>{user.role}</TableCell>
      <TableCell className={cn(managementTextCellClass, "min-w-44")}>{user.jobTitle}</TableCell>
      <TableCell className={cn(managementTextCellClass, "min-w-44")}>{user.organization}</TableCell>
      <TableCell className={cn(managementCellClass, pinnedBodyCellFromSmClass, PIN_STATUS)}>
        <StatusChip status={user.status} />
      </TableCell>
      <TableCell className={cn(managementCellClass, pinnedBodyCellClass, PIN_MANAGE, "text-right")}>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => onManageUser(user.id)}
          className={compactSecondaryButton}
        >
          Manage
          <span className="sr-only"> {name}</span>
        </button>
      </TableCell>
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

  const {
    data: users = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useUsers();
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
  const rangeLabel = isLoading
    ? "Loading…"
    : totalCount === 0
      ? "0 of 0"
      : `${startIndex + 1}–${endIndex} of ${totalCount}`;
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + rowsPerPage,
  );

  // An error takes over only when there is no list to show.
  const loadFailed = isError && users.length === 0;
  const message = loadFailed ? (
    <ErrorNotice
      className="mx-auto max-w-md"
      title="Couldn't load the user list."
      onRetry={() => void refetch()}
      isRetrying={isFetching}
    />
  ) : !isLoading && totalCount === 0 ? (
    users.length === 0 ? (
      <ManagementTableMessage title="No user accounts yet." />
    ) : (
      <ManagementTableMessage title="No users match your search or filters.">
        Clear the search, or remove a filter above.
      </ManagementTableMessage>
    )
  ) : undefined;

  const handleViewDocuments = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) setViewDocumentsUser(user);
  };

  const handleManageUser = (userId: string) => {
    setManageUserId(userId);
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="User Management"
        description="View users and change their role or account status"
      />

      <ManagementTableShell
        label="Users"
        columns={TABLE_HEADERS}
        searchLabel="Search users"
        searchPlaceholder="Search users"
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
        isBusy={isLoading}
        message={message}
      >
        {isLoading ? (
          <ManagementTableSkeletonRows
            columnCount={TABLE_HEADERS.length}
            label="Loading users…"
          />
        ) : (
          paginatedUsers.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              onViewDocuments={handleViewDocuments}
              onManageUser={handleManageUser}
            />
          ))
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
