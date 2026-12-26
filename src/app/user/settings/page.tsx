import PageHeader from "@/components/shared/pageHeader";
import UserInfoTab from "@/components/shared/userInfoTab";

export default function UserSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="User Settings" description="Manage your account settings and preferences" />
      <UserInfoTab />
    </div>
  );
}
