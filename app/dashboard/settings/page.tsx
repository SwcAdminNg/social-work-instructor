import { ProfileSettings } from "@/components/dashboard/ProfileSettings";
import { PageHeader } from "@/components/ui/primitives";

export const metadata = {
  title: "Profile Settings | Social Work Nigeria Instructor",
  description: "Manage your instructor profile settings.",
};

export default function SettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6">
      <PageHeader eyebrow="Account" title="Settings" description="Keep your profile, documents and sign-in methods up to date." />
      <ProfileSettings />
    </div>
  );
}
