"use client";
import PageHeader from "@/components/shared/pageHeader";
export default function UserManagementPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <PageHeader {...({ title: "User Management" } as any)} />
      <p className="text-lg text-gray-600">
        This is the user management page. Here you can manage your users.
      </p>
    </div>
  );
}
