import { DashboardShell } from "@/components/dashboard/DashboardShell";
import type { DashboardUserProfile } from "@/components/dashboard/instructor/types";
import { fetchApi } from "@/lib/fetchApi";
import { preloadSiteFonts, siteFonts } from "@/lib/fonts";
import "../lms.css";

async function getDashboardUser(): Promise<DashboardUserProfile | null> {
  try {
    const res = await fetchApi("/users/me", { cache: "no-store" });
    if (!res.ok) return null;

    const json = await res.json().catch(() => ({}));
    return json?.data ?? null;
  } catch {
    return null;
  }
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  preloadSiteFonts();
  const user = await getDashboardUser();

  return (
    <DashboardShell
      fontClassName={siteFonts}
      userHasProfilePicture={
        user ? Boolean(user.profile_picture_url) : undefined
      }
      access={user?.access ?? null}
    >
      {children}
    </DashboardShell>
  );
}
