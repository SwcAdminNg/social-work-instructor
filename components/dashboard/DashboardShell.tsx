"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Menu } from "lucide-react";
import type { UserAccess } from "@/components/dashboard/instructor/types";
import { AccessProvider, useAccess } from "@/components/studio/AccessContext";
import { SidebarProvider, useSidebar } from "./SidebarContext";
import { BadgeCountsProvider, badgeLabel, useBadgeCounts } from "./BadgeCounts";
import { Sidebar } from "./Sidebar";
import { DashboardHeader } from "./DashboardHeader";
import { PasskeyPrompt } from "./PasskeyPrompt";
import { canShowNavItem, dashboardTabs, isNavItemActive } from "./nav-items";

function ProfilePhotoBanner() {
  return (
    <div className="lms-rise mx-auto mb-6 flex w-full max-w-[1500px] items-center justify-between gap-3 rounded-[20px] bg-clay-wash p-2.5 pl-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--sw-clay)_30%,transparent)] sm:gap-4 sm:rounded-[24px] sm:p-5">
      <div className="flex min-w-0 items-center gap-2.5 sm:items-start sm:gap-3.5">
        <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-clay text-white sm:h-11 sm:w-11">
          <Camera className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
        </span>
        <div className="min-w-0">
          <p className="m-0 text-[0.88rem] font-semibold leading-snug text-ink sm:text-[0.95rem]">
            Add a professional profile photo
          </p>
          <p className="m-0 mt-1 hidden max-w-3xl text-sm leading-relaxed text-ink-2 sm:block">
            Your photo helps learners, fellow instructors and community members
            recognise you across discussions and profile reviews.
          </p>
        </div>
      </div>
      <Link
        href="/dashboard/settings?profile_photo=instructor"
        className="lms-btn flex-none max-sm:px-4"
      >
        Add photo
      </Link>
    </div>
  );
}

/** Course editing, marking and review screens pin a save or decision bar to the foot of the page. */
function hasOwnFootBar(pathname: string) {
  return /^\/dashboard\/(courses|assessments|approval-centre)\/.+/.test(pathname);
}

/** Small screens: the main destinations and the full menu, one tap away. */
function MobileTabBar() {
  const pathname = usePathname();
  const counts = useBadgeCounts();
  const { mobileOpen, setMobileOpen } = useSidebar();
  const { access } = useAccess();

  // Screens with their own save or decision bar at the foot keep that space to themselves.
  if (hasOwnFootBar(pathname)) return null;

  return (
    <nav aria-label="Quick navigation" className="lms-tabbar lg:hidden">
      {dashboardTabs.filter((tab) => canShowNavItem(tab, access)).map((tab) => {
        const Icon = tab.icon;
        const count = tab.badge ? counts[tab.badge] : 0;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isNavItemActive(pathname, tab.href) ? "page" : undefined}
            className="lms-tab"
          >
            <Icon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
            <span>{tab.label}</span>
            {count > 0 && (
              <span className="lms-dot">
                {badgeLabel(count)}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-expanded={mobileOpen}
        aria-controls="dashboard-rail"
        className="lms-tab"
      >
        <Menu className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
        <span>More</span>
      </button>
    </nav>
  );
}

function Content({
  children,
  userHasProfilePicture,
  access,
}: {
  children: React.ReactNode;
  userHasProfilePicture?: boolean;
  access?: UserAccess | null;
}) {
  const { collapsed } = useSidebar();
  const pathname = usePathname();
  const showPhotoBanner =
    userHasProfilePicture === false &&
    !pathname.startsWith("/dashboard/settings");

  return (
    <div
      className={`flex min-h-dvh min-w-0 flex-col transition-[padding] duration-500 ease-sw motion-reduce:transition-none ${
        collapsed
          ? "lg:pl-[var(--lms-rail-min)]"
          : "lg:pl-[var(--lms-rail)]"
      }`}
    >
      <DashboardHeader access={access} />
      <main
        id="main-content"
        className={`min-w-0 flex-1 px-3 pt-5 sm:px-5 sm:pt-6 lg:px-7 lg:pb-10 ${hasOwnFootBar(pathname) ? "pb-10" : "pb-32"}`}
      >
        {showPhotoBanner && <ProfilePhotoBanner />}
        {children}
      </main>
      <MobileTabBar />
      <PasskeyPrompt />
    </div>
  );
}

export function DashboardShell({
  children,
  userHasProfilePicture,
  access,
  fontClassName = "",
}: {
  children: React.ReactNode;
  userHasProfilePicture?: boolean;
  access?: UserAccess | null;
  /** Font variable classes for the display and accent faces. */
  fontClassName?: string;
}) {
  return (
    <AccessProvider access={access ?? null}>
      <SidebarProvider>
        <BadgeCountsProvider>
          <div className={`lms-root sw ${fontClassName}`}>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[2100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-[#10231a]"
            >
              Skip to main content
            </a>
            <Sidebar access={access} />
            <Content userHasProfilePicture={userHasProfilePicture} access={access}>
              {children}
            </Content>
          </div>
        </BadgeCountsProvider>
      </SidebarProvider>
    </AccessProvider>
  );
}
