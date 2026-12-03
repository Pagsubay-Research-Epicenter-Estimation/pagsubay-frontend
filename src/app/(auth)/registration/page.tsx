import { redirect } from "next/navigation";
import RegistrationClient from "./registration-client";

export default async function RegistrationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token.trim()) redirect("/login");

  return <RegistrationClient invitationToken={token} />;
}
