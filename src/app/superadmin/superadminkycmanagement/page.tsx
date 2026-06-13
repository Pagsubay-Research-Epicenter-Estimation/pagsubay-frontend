'use client';

import React, { useState } from 'react';
import SearchBar from '@/components/features/searchbar'; 
// import FilterTracker from '@/components/FilterTracker';
import ReviewKYCDocumentBtn from '@/components/features/ReviewKYCDocumentBtn';
import { useUser } from '@/lib/hooks/useUser';
import { IoChevronBack, IoChevronForward, IoChevronDown } from 'react-icons/io5';

// Matching your exact backend data structure shape for consistency
type ResearcherRecord = {
  id: string;
  email: string;
  jobtitle: string;
  firstName: string;
  lastName: string;
  organization: string;
};

export default function SuperAdminKycPage() {
  // Fetching the authenticated admin context
  const { data: currentUser, isLoading: isAdminLoading } = useUser();
  
  // Table UI control states
  const [searchQuery, setSearchQuery] = useState('');
  const [perPage, setPerPage] = useState(25);

  // Structural mock data mapping to match your domain entities exactly
  const placeholderResearchers: ResearcherRecord[] = Array(4).fill({
    id: '1',
    lastName: 'Dela Cruz',
    firstName: 'Juan',
    email: 'JDelaCruz@gmail.com',
    jobtitle: 'Researcher',
    organization: 'PHIVOLCS',
  });

  return (
    <div className="min-h-screen bg-[#f4f7f9] p-6 font-sans">
      <div className="mx-auto max-w-400 rounded-lg border border-gray-200 bg-white shadow-sm">
        
        {/* Top Controls Header Bar */}
        <div className="flex flex-col gap-4 border-b border-gray-100 bg-white p-4 sm:flex-row sm:items-center">
          <div className="w-full sm:max-w-xs">
            <SearchBar 
              value={searchQuery} 
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)} 
            />
          </div>
          <div className="flex flex-1 items-center gap-2 rounded border border-gray-200 bg-[#f4f7f9] px-3 py-2 text-xs text-gray-500">
            <span className="text-gray-400 font-medium shrink-0">Applied Filters:</span>
            {/* Self-contained tracker hooked straight into your Zustand store */}
            {/* <FilterTracker /> */}
          </div>
        </div>

        {/* Data Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#006699] text-white">
                <th className="px-6 py-3 text-xs font-semibold tracking-wide">Last Name</th>
                <th className="px-6 py-3 text-xs font-semibold tracking-wide">First Name</th>
                <th className="px-6 py-3 text-xs font-semibold tracking-wide">Email</th>
                <th className="px-6 py-3 text-xs font-semibold tracking-wide">Job Title</th>
                <th className="px-6 py-3 text-xs font-semibold tracking-wide">Organization</th>
                <th className="px-6 py-3 text-center text-xs font-semibold tracking-wide">Review / Approval</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-700">
              {isAdminLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-gray-400">
                    Verifying admin session authorization...
                  </td>
                </tr>
              ) : (
                placeholderResearchers.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-6 py-3.5 text-xs">{row.lastName}</td>
                    <td className="px-6 py-3.5 text-xs">{row.firstName}</td>
                    <td className="px-6 py-3.5 text-xs text-gray-500">{row.email}</td>
                    <td className="px-6 py-3.5 text-xs">{row.jobtitle}</td>
                    <td className="px-6 py-3.5 text-xs font-medium text-gray-600">{row.organization}</td>
                    <td className="px-6 py-3.5 text-center">
                      <ReviewKYCDocumentBtn/>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Layout Table Pagination Footer */}
        <div className="flex items-center justify-end gap-4 border-t border-gray-200 p-4 text-xs text-gray-600">
          
          {/* Items Per Page Picker */}
          <div className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 shadow-sm">
            <span>{perPage} per page</span>
            <IoChevronDown className="text-gray-400 text-sm" />
          </div>

          {/* Record Count Range */}
          <div className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 shadow-sm tracking-wide">
            1-25 of 3500
          </div>

          {/* Nav Controls */}
          <div className="flex items-center rounded-lg border border-gray-300 bg-white shadow-sm divide-x divide-gray-300">
            <button className="p-2 text-gray-500 hover:bg-gray-50 transition">
              <IoChevronBack className="text-base" />
            </button>
            <button className="p-2 text-gray-500 hover:bg-gray-50 transition">
              <IoChevronForward className="text-base" />
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
}