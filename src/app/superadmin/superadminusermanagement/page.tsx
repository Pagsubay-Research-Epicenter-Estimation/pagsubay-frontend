"use client";

import React, { useMemo, useState } from "react";
import PageHeader from "@/components/shared/pageHeader";
import SearchBar from "@/components/features/searchbar";
import FilterTracker from "@/components/features/filtertracker";
import ViewDocumentsButton from "@/components/features/ViewDocumentsButton";
import ManageUserButton from "@/components/features/ManageUserButton";
import ViewDocumentModal from "@/components/features/ViewDocumentModal";
import ManageUserModal from "@/components/features/ManageUserModal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HiOutlineUserGroup } from "react-icons/hi";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useUsers, type ManagedUser } from "@/lib/hooks/useUser";
import { useUserFilterStore } from "@/stores/useFilterStore";
import { cn } from "@/lib/utils";

const ROWS_PER_PAGE_OPTIONS = [10, 15, 25];
const ROW_HEIGHT_CLASS = "h-11";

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
  statuses: ("Active" | "Pending" | "Suspended")[]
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

export default function UserManagementPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [viewDocumentsUser, setViewDocumentsUser] = useState<ManagedUser | null>(null);
  const [manageUser, setManageUser] = useState<ManagedUser | null>(null);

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
        statuses
      ),
    [users, search, lastNameSort, firstNameSort, roles, statuses]
  );

  const totalCount = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / rowsPerPage));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalCount);
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + rowsPerPage);
  const tableRows = Array.from(
    { length: rowsPerPage },
    (_, index) => paginatedUsers[index] ?? null
  );

  const handleViewDocuments = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) setViewDocumentsUser(user);
  };

  const handleManageUser = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) setManageUser(user);
  };

  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        title="User Management"
        description="Create, edit, and deactivate user accounts"
        icon={HiOutlineUserGroup}
      />

      <div className="flex w-full flex-col overflow-hidden rounded-[15px] bg-white shadow-md">
        <div className="flex items-center gap-4 bg-pagsubay-sky-600 px-6 py-4">
          <div className="flex-1">
            <SearchBar
              type="filter"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <FilterTracker />
        </div>

        <div
          className="w-full"
          style={{ minHeight: `calc(${rowsPerPage} * 2.75rem + 2.75rem)` }}
        >
          <Table className="w-full table-fixed">
            <TableHeader>
              <TableRow className="border-0 bg-pagsubay-sky-800 hover:bg-pagsubay-sky-800">
                {[
                  "Last Name",
                  "First Name",
                  "KYC Documents",
                  "Role",
                  "Job Title",
                  "Organization",
                  "Status",
                  "Manage",
                ].map((header) => (
                  <TableHead
                    key={header}
                    className="h-11 px-4 text-sm font-semibold text-white"
                  >
                    {header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: rowsPerPage }).map((_, index) => (
                  <TableRow
                    key={`loading-${index}`}
                    className={cn("border-b border-slate-100", ROW_HEIGHT_CLASS)}
                  >
                    <TableCell
                      colSpan={8}
                      className="px-4 text-center text-sm text-slate-500"
                    >
                      {index === 0 ? "Loading users..." : "\u00A0"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                tableRows.map((user, index) => (
                  <TableRow
                    key={user?.id ?? `empty-${index}`}
                    className={cn(
                      "border-b border-slate-100",
                      ROW_HEIGHT_CLASS,
                      user && "hover:bg-slate-50"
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
                          <ViewDocumentsButton
                            userId={user.id}
                            onClick={handleViewDocuments}
                          />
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
                            getStatusClassName(user.status)
                          )}
                        >
                          {user.status}
                        </TableCell>
                        <TableCell className="px-4">
                          <ManageUserButton
                            userId={user.id}
                            onClick={handleManageUser}
                          />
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
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-end gap-4 border-t border-slate-100 px-6 py-4">
          <Select
            value={String(rowsPerPage)}
            onValueChange={(val) => {
              setRowsPerPage(Number(val));
              setPage(1);
            }}
          >
            <SelectTrigger className="w-36 rounded-full bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROWS_PER_PAGE_OPTIONS.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option} per page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700">
              {totalCount === 0
                ? "0-0 of 0"
                : `${startIndex + 1}-${endIndex} of ${totalCount}`}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              aria-label="Previous page"
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              aria-label="Next page"
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {viewDocumentsUser && (
        <ViewDocumentModal
          user={viewDocumentsUser}
          onClose={() => setViewDocumentsUser(null)}
        />
      )}

      {manageUser && (
        <ManageUserModal
          user={manageUser}
          onClose={() => setManageUser(null)}
        />
      )}
    </div>
  );
}
