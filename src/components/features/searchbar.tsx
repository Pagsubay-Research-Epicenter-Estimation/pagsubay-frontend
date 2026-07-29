import { Input } from "@/components/ui/input";
import { HiOutlineSearchCircle } from "react-icons/hi";
import { HiFilter } from "react-icons/hi";
import { HiOutlineFilter } from "react-icons/hi";
import { useState } from "react";
import Filter from "./filter";

// SearchBar component with optional filter icon
// Use the `type` prop to determine if the filter icon should be displayed
// Example usage:
// <SearchBar
//  type="filter"
//  value={search}
//  onChange={(e) => setSearch(e.target.value)}
// />
//
interface SearchBarProps {
  type?: "default" | "filter";
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function SearchBar({
  type = "filter",
  value,
  onChange,
}: SearchBarProps) {
  const [isFiltered, setIsFiltered] = useState(false);
  return (
    <div className="relative w-150 overflow-visible">
      <HiOutlineSearchCircle className="absolute left-5 size-5 top-1/2 transform -translate-y-1/2 text-black " />
      <Input
        type="search"
        placeholder="Search"
        value={value}
        onChange={onChange}
        className="w-full rounded-4xl border bg-white px-15 py-6"
      />

      {type === "filter" && (
        <div
          className="absolute right-5 top-1/2 z-50 -translate-y-1/2 cursor-pointer text-slate-600"
          onClick={() => setIsFiltered(!isFiltered)}
        >
          {isFiltered ? (
            <HiFilter className="size-5" />
          ) : (
            <HiOutlineFilter className="size-5" />
          )}

          {isFiltered && (
            <div className="absolute left-0 top-10 z-50 mt-2 w-[22rem]">
              <Filter />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
