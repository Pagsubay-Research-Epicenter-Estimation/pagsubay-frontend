import { Input } from "@/components/ui/input"
import { HiOutlineSearchCircle } from "react-icons/hi"
import { HiFilter } from "react-icons/hi"
import { HiOutlineFilter } from "react-icons/hi"
import { useState } from "react"
import Filter from "./filter"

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
  type?: "default" | "filter"
  value?: string
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
}

export default function SearchBar({ type = "filter", value, onChange }: SearchBarProps) {
    const [isFiltered, setIsFiltered] = useState(false);
  return (
    <div className="relative">
      <HiOutlineSearchCircle className="absolute left-5 size-5 top-1/2 transform -translate-y-1/2 text-slate-600" />
      <Input
        type="search"
        placeholder="Search"
        value = {value}
        onChange={onChange}
        className="w-full rounded-4xl border bg-transparent px-15 py-6 text-base shadow-xs focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:border-ring aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive"
      />

      {type === "filter" && (
        <div 
          className="absolute right-5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-600"
          onClick={() => setIsFiltered(!isFiltered)}
        >
          {isFiltered ? (
            <HiFilter className="size-5" />
          ) : (
            <HiOutlineFilter className="size-5" />
          )}

          {isFiltered && 
          <div className="absolute right-0 top-10 mt-2 z-10">
            <Filter/>
          </div>
          }
        </div>
        
      )}
    </div>
  )
}