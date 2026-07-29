"use client";

import React, { useState } from "react";
import { HiOutlineUserAdd } from "react-icons/hi";
import InviteUserModal from "@/components/features/InviteUserModal";

export default function InviteUserButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-[#006699] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-200 hover:bg-[#004f77]"
      >
        <HiOutlineUserAdd className="size-4" />
        Invite New User
      </button>

      {isOpen && <InviteUserModal onClose={() => setIsOpen(false)} />}
    </>
  );
}
