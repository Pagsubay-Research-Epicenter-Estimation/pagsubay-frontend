'usecl';
import React, { useState } from 'react';

export default function ReviewKYCDocumentBtn() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="rounded bg-[#006699] px-6 py-1.5 text-xs font-medium text-white transition hover:bg-[#004f77]"
      >
        Review
      </button>

      {/* Placeholder Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-gray-900">Review KYC Document</h3>
            <p className="mt-2 text-sm text-gray-500">
              Modal placeholder for evaluating researcher registration.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setIsOpen(false)}
                className="rounded border border-gray-300 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded bg-[#006699] px-4 py-2 text-xs font-medium text-white hover:bg-[#004f77]"
              >
                Approve / Verify
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}