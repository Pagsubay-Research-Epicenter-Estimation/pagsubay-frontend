"use client";

type ManageUserButtonProps = {
  userId: string;
  onClick: (userId: string) => void;
};

export default function ManageUserButton({
  userId,
  onClick,
}: ManageUserButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onClick(userId)}
      className="rounded-full bg-pagsubay-sky-800 px-5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700"
    >
      Manage
    </button>
  );
}
