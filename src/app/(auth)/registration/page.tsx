import { Suspense } from "react";
import RegistrationClient from "./registration-client";

export default function RegistrationPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading registration form...
        </div>
      }
    >
      <RegistrationClient />
    </Suspense>
  );
}
