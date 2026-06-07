"use client";

import { X } from "lucide-react";
import type { ManagedUser } from "@/lib/hooks/useUser";

type ManageUserModalProps = {
  user: ManagedUser;
  onClose: () => void;
};

export default function ManageUserModal({ user, onClose }: ManageUserModalProps) {
  const targetUserName = `${user.firstName} ${user.lastName}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md rounded-xl border border-pagsubay-slate-200 bg-white p-8 shadow-lg font-pagsubay">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-pagsubay-slate-800">
            Manage User
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-pagsubay-slate-400 transition-colors hover:text-pagsubay-slate-600"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mb-6 text-sm text-pagsubay-slate-500">
          User management actions for{" "}
          <span className="font-semibold text-pagsubay-slate-700">
            {targetUserName}
          </span>
          . Edit, deactivate, and role management will be implemented here.
        </p>

        <dl className="mb-6 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-pagsubay-slate-500">User ID</dt>
            <dd className="font-medium text-pagsubay-slate-800">{user.id}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-pagsubay-slate-500">Role</dt>
            <dd className="font-medium text-pagsubay-slate-800">{user.role}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-pagsubay-slate-500">Job Title</dt>
            <dd className="font-medium text-pagsubay-slate-800">{user.jobTitle}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-pagsubay-slate-500">Organization</dt>
            <dd className="font-medium text-pagsubay-slate-800">{user.organization}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-pagsubay-slate-500">Status</dt>
            <dd className="font-medium text-pagsubay-slate-800">{user.status}</dd>
          </div>
        </dl>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-pagsubay-slate-300 px-4 py-2 text-sm font-medium text-pagsubay-slate-600 transition-colors hover:bg-pagsubay-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-pagsubay-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
