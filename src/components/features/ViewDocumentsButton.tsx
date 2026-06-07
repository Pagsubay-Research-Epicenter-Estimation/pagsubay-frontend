"use client";

type ViewDocumentsButtonProps = {
  userId: string;
  onClick: (userId: string) => void;
};

export default function ViewDocumentsButton({
  userId,
  onClick,
}: ViewDocumentsButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onClick(userId)}
      className="rounded-full bg-pagsubay-sky-800 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700"
    >
      View Documents
    </button>
  );
}
