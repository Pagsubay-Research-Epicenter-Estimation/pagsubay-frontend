"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "../ui/checkbox";
import { useUserFilterStore } from "@/stores/useFilterStore";

type SortOrder = "Ascending" | "Descending";
type Role = "User" | "Admin";
type Status = "Active" | "Pending" | "Suspended";

export default function Filter() {
  const {
    lastNameSort,
    setLastNameSort,
    firstNameSort,
    setFirstNameSort,
    roles,
    toggleRole,
    statuses,
    toggleStatus,
    resetSort,
    resetRoles,
    resetStatuses,
  } = useUserFilterStore();

  return (
    <div className="w-full rounded-lg border border-slate-200 bg-white p-4 shadow-lg flex flex-col gap-4 font-pagsubay">
      <p className="font-semibold">Filter</p>
      <hr />

      <div className="flex flex-col gap-2">
        <div className="flex flex-row justify-between">
          <p className="text-sm">Sort Last Name</p>
          <button
            onClick={() => resetSort("last")}
            className="text-red-800 text-sm"
          >
            <b>Reset</b>
          </button>
        </div>
        <Select
          value={lastNameSort || ""}
          onValueChange={(val) => setLastNameSort(val as SortOrder)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Ascending">Ascending A-Z</SelectItem>
            <SelectItem value="Descending">Descending Z-A</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <hr />

      <div className="flex flex-col gap-2">
        <div className="flex flex-row justify-between">
          <p className="text-sm">Sort First Name</p>
          <button
            onClick={() => resetSort("first")}
            className="text-red-800 text-sm"
          >
            <b>Reset</b>
          </button>
        </div>
        <Select
          value={firstNameSort || ""}
          onValueChange={(val) => setFirstNameSort(val as SortOrder)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Ascending">Ascending A-Z</SelectItem>
            <SelectItem value="Descending">Descending Z-A</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <hr />

      <div className="flex flex-col gap-2">
        <div className="flex flex-row justify-between">
          <p className="text-sm">Role</p>
          <button onClick={resetRoles} className="text-red-800 text-sm">
            <b>Reset</b>
          </button>
        </div>
        <div className="flex flex-row gap-5">
          {["User", "Admin"].map((role) => (
            <div key={role} className="flex flex-row gap-2 items-center">
              <Checkbox
                id={`role-${role}`}
                checked={roles.includes(role as Role)}
                onCheckedChange={() => toggleRole(role as Role)}
              />
              <label htmlFor={`role-${role}`} className="text-sm font-medium">
                {role}
              </label>
            </div>
          ))}
        </div>
      </div>
      <hr />

      <div className="flex flex-col gap-2">
        <div className="flex flex-row justify-between">
          <p className="text-sm">Status</p>
          <button onClick={resetStatuses} className="text-red-800 text-sm">
            <b>Reset</b>
          </button>
        </div>
        <div className="flex flex-row gap-5">
          {["Active", "Pending", "Suspended"].map((status) => (
            <div key={status} className="flex flex-row gap-2 items-center">
              <Checkbox
                id={`status-${status}`}
                checked={statuses.includes(status as Status)}
                onCheckedChange={() => toggleStatus(status as Status)}
              />
              <label
                htmlFor={`status-${status}`}
                className="text-sm font-medium"
              >
                {status}
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
