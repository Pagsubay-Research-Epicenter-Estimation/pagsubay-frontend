// src/components/features/InviteUserModal.tsx
"use client";

import { useState } from "react";

// SAMPLE USAGE:
// <InviteUserModal onClose={() => setShowInvite(false)} />

type InviteUserModalProps = {
  onClose: () => void;
};

type Role = "Researcher" | "Data Analyst" | "Admin";

const ROLES: Role[] = ["Researcher", "Data Analyst", "Admin"];

export default function InviteUserModal({ onClose }: InviteUserModalProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [isLoading, setIsLoading] = useState(false);

  const isValid = email.trim() !== "" && role !== "";

  const handleSend = async () => {
    if (!isValid) return;
    setIsLoading(true);
    try {
      // TODO: wire to actual invite API endpoint
      await new Promise((res) => setTimeout(res, 800));
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md rounded-xl border border-pagsubay-slate-200 bg-white p-8 shadow-lg font-pagsubay">
        {/* Title */}
        <h2 className="mb-6 text-lg font-bold text-pagsubay-slate-800">
          Invite New User
        </h2>

        <div className="space-y-4">
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="invite-email"
              className="text-sm text-pagsubay-slate-500"
            >
              Email
            </label>
            <input
              id="invite-email"
              type="email"
              placeholder="email@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-pagsubay-slate-200 bg-pagsubay-slate-100 px-3 py-2 text-sm text-pagsubay-slate-700 placeholder:text-pagsubay-slate-400 focus:outline-none focus:ring-2 focus:ring-pagsubay-sky-500"
            />
          </div>

          {/* Role */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="invite-role"
              className="text-sm text-pagsubay-slate-500"
            >
              Role
            </label>
            <select
              id="invite-role"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full rounded-md border border-pagsubay-slate-200 bg-white px-3 py-2 text-sm text-pagsubay-slate-700 focus:outline-none focus:ring-2 focus:ring-pagsubay-sky-500"
            >
              <option value="" disabled>
                Select a role
              </option>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Disclaimer */}
          <p className="text-xs leading-relaxed text-pagsubay-slate-400">
            This action cannot be undone. This will send an auto-generated email
            to this address inviting them to use the system, along with a magic
            link which allows them to register and apply as a user for this
            system.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-8 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-md bg-pagsubay-slate-200 px-5 py-2 text-sm font-medium text-pagsubay-slate-800 transition-colors hover:bg-pagsubay-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={!isValid || isLoading}
            className="rounded-md bg-pagsubay-sky-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
