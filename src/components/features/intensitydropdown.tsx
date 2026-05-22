"use client";
import { useState } from "react";
import { ChevronsUpDown } from "lucide-react"; 

//SAMPLE USAGE
//<IntensityDropdown defaultValue={3} />
//defaultValue is optional and can be set to any number in the options array (default is [1,2,3,4,5])

type IntensityDropdownProps = {
    defaultValue?: number;
    onChange?: (value: number) => void;
    options?: number[]; // allows flexibility but defaults provided
    placeholder?: string;
};

export default function IntensityDropdown({defaultValue, onChange, options = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], placeholder = "Select intensity",}: IntensityDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedValue, setSelectedValue] = useState<number | undefined>(defaultValue);
    const handleSelect = (val: number) => {
        setSelectedValue(val);
        onChange?.(val);
        setIsOpen(false);
    };
    return (
        <div className="relative flex w-full max-w-xs flex-col gap-1.25 font-sans">
        <h1 className="text-sm font-pagsubay font-medium text-pagsubay-slate-800">Intensity Level</h1>
        {/* Trigger */}
        <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-md border border-pagsubay-slate-300 bg-white px-3 py-1 text-sm text-pagsubay-slate-800 font-pagsubay font-medium shadow-xs"
        >
            <span className={`${selectedValue ? "" : "text-gray-400"}`}>
            {selectedValue ?? placeholder}
            </span>
            <ChevronsUpDown
            className={`h-4 w-4 transition-transform`}
            />
        </button>
        {/* Dropdown */}
        {isOpen && (
            <div className="absolute z-10 mt-1 w-full max-h-48 overflow-y-auto font-pagsubay rounded-md border border-pagsubay-slate-300 text-pagsubay-slate-800 bg-slate-50 shadow-md">
            {options.map((opt) => (
                <button
                key={opt}
                onClick={() => handleSelect(opt)}
                className={`w-full px-3 py-2 text-left font-pagsubay text-sm transition text-pagsubay-slate-800 hover:bg-gray-100 ${
                    selectedValue === opt ? "font-medium" : ""
                }`}
                >
                {opt}
                </button>
            ))}
            </div>
        )}
        </div>
    );
}