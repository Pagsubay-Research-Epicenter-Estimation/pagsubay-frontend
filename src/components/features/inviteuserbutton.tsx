import React, { useState } from 'react';

export default function InviteUserButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-[#006699] hover:bg-[#004f77] text-white font-medium rounded-lg shadow-sm transition-colors duration-200"
      >
        Invite User
      </button>

      {/* Invite User Modal Placeholder */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative mx-4 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Invite New User</h3>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold p-1"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            {/* Modal Body Content Placeholder */}
            <div className="space-y-4">
              <p className="text-sm text-gray-500">
                [Placeholder: Add invite forms, email fields, and role configuration controls here.]
              </p>
              <div className="w-full h-32 bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-xs text-gray-400">
                Form Inputs & Role Selectors
              </div>
            </div>

            {/* Modal Footer actions */}
            <div className="mt-6 flex justify-end gap-3 border-t pt-3">
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert("Invite logic placeholder fired!");
                  setIsOpen(false);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-[#006699] hover:bg-[#004f77] rounded-lg transition-colors"
              >
                Send Invitation
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}