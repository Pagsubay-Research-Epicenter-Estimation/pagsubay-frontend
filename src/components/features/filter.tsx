'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "../ui/checkbox"
import { useUserFilterStore } from "@/stores/useFilterStore";

export default function Filter() {
    // Destructure everything needed from the store
    const { 
        lastNameSort, setLastNameSort, 
        firstNameSort, setFirstNameSort,
        roles, toggleRole,
        statuses, toggleStatus,
        resetSort, resetRoles, resetStatuses
    } = useUserFilterStore();

    return (
        <div className="p-4 w-full outline outline-1 outline-slate-200 rounded-lg flex flex-col gap-5 bg-white">
            <p className="font-semibold">Filter</p>
            <hr />

            {/* Last Name Sort */}
            <div className="flex flex-col gap-2">
                <div className="flex flex-row justify-between">
                    <p className="text-sm">Sort Last Name</p>
                    <button onClick={() => resetSort('last')} className="text-red-800 text-sm"><b>Reset</b></button>
                </div>
                <Select value={lastNameSort || ""} onValueChange={(val) => setLastNameSort(val as any)}>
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

            {/* First Name Sort */}
            <div className="flex flex-col gap-2">
                <div className="flex flex-row justify-between">
                    <p className="text-sm">Sort First Name</p>
                    <button onClick={() => resetSort('first')} className="text-red-800 text-sm"><b>Reset</b></button>
                </div>
                <Select value={firstNameSort || ""} onValueChange={(val) => setFirstNameSort(val as any)}>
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

            {/* Role Filter */}
            <div className="flex flex-col gap-2">
                <div className="flex flex-row justify-between">
                    <p className="text-sm">Role</p>
                    <button onClick={resetRoles} className="text-red-800 text-sm"><b>Reset</b></button>
                </div>
                <div className="flex flex-row gap-5">
                    {['User', 'Admin'].map((role) => (
                        <div key={role} className="flex flex-row gap-2 items-center">
                            <Checkbox 
                                id={`role-${role}`} 
                                checked={roles.includes(role as any)} 
                                onCheckedChange={() => toggleRole(role as any)} 
                            />
                            <label htmlFor={`role-${role}`} className="text-sm font-medium">
                                {role}
                            </label>
                        </div>
                    ))}
                </div>
            </div>
            <hr />

            {/* Status Filter */}
            <div className="flex flex-col gap-2">
                <div className="flex flex-row justify-between">
                    <p className="text-sm">Status</p>
                    <button onClick={resetStatuses} className="text-red-800 text-sm"><b>Reset</b></button>
                </div>
                <div className="flex flex-row gap-5">
                    {['Active', 'Pending', 'Suspended'].map((status) => (
                        <div key={status} className="flex flex-row gap-2 items-center">
                            <Checkbox 
                                id={`status-${status}`} 
                                checked={statuses.includes(status as any)} 
                                onCheckedChange={() => toggleStatus(status as any)} 
                            />
                            <label htmlFor={`status-${status}`} className="text-sm font-medium">
                                {status}
                            </label>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
