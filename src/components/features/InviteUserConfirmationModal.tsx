"use client";

type InviteUserConfirmationModalProps = {
  invitedEmail: string; // 👈 replaced useUser()
  onContinue: () => void;
};

export default function InviteUserConfirmationModal({
  invitedEmail,
  onContinue,
}: InviteUserConfirmationModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md rounded-xl border border-pagsubay-slate-200 bg-white p-8 shadow-lg font-pagsubay">
        <h2 className="mb-3 text-lg font-bold text-pagsubay-slate-800">
          Success
        </h2>

        <p className="text-sm leading-relaxed text-pagsubay-slate-500">
          <span className="font-semibold text-pagsubay-slate-700">
            {invitedEmail}
          </span>{" "}
          has been sent an email inviting them to register for this system.
        </p>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={onContinue}
            className="rounded-md bg-pagsubay-sky-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-pagsubay-sky-700 focus:outline-none focus:ring-2 focus:ring-pagsubay-sky-500 focus:ring-offset-2"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
