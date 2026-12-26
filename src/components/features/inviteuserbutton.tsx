"use client";

import React, { useRef, useState } from "react";
import { UserPlus } from "lucide-react";
import InviteUserModal from "@/components/features/InviteUserModal";
import { primaryButton } from "@/components/features/managementUi";

export default function InviteUserButton() {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClose = () => {
    setIsOpen(false);
    // "Invitation sent" opens after the form dialog has gone, so it has no
    // button of its own to hand focus back to: bring focus back here.
    window.setTimeout(() => {
      const active = document.activeElement;
      if (!active || active === document.body) buttonRef.current?.focus();
    }, 0);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className={primaryButton}
      >
        <UserPlus className="size-4" aria-hidden="true" />
        Invite new user
      </button>

      {isOpen && <InviteUserModal onClose={handleClose} />}
    </>
  );
}
