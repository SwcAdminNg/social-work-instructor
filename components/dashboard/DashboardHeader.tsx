"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Camera, Globe, Menu, Moon, Sun, X } from "lucide-react";
import type { UserAccess } from "@/components/dashboard/instructor/types";
import { useTheme } from "@/components/generic/ThemeProvider";
import { useSidebar } from "./SidebarContext";
import { badgeLabel, useBadgeCounts } from "./BadgeCounts";
import { getPageTitle } from "./nav-items";
import { NotificationCenter } from "./notifications/NotificationCenter";
import { LogoutButton } from "./LogoutButton";
import { IconChatBubble } from "./icons";

function primaryRoleLabel(access?: UserAccess | null) {
  const roles = access?.roles?.map((role) => role.role).filter(Boolean) ?? [];
  const courseRoles = access?.course_access?.flatMap((course) => course.roles ?? []) ?? [];
  const role = roles[0] ?? courseRoles[0];

  if (role) {
    const words = role.replaceAll("_", " ").toLowerCase();
    return words.charAt(0).toUpperCase() + words.slice(1);
  }
  if (access?.capabilities?.can_publish) return "Platform admin";
  if (access?.capabilities?.can_review_content) return "Reviewer";
  return "Instructor";
}

function Avatar({
  url,
  initial,
  size,
  large,
  onError,
}: {
  url: string | null;
  initial: string;
  size: string;
  large?: boolean;
  onError: () => void;
}) {
  return (
    <span className={`lms-rainbow ${large ? "lms-rainbow--lg" : ""}`}>
      <span className={`grid flex-none place-items-center overflow-hidden rounded-full bg-brand font-semibold text-white ${size}`}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="h-full w-full object-cover" onError={onError} />
        ) : (
          initial
        )}
      </span>
    </span>
  );
}

export function DashboardHeader({ access }: { access?: UserAccess | null }) {
  const { data: session } = useSession();
  const { mobileOpen, setMobileOpen } = useSidebar();
  const counts = useBadgeCounts();
  const { theme, toggle } = useTheme();
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);

  const displayName = session?.user?.name || session?.user?.email?.split("@")[0] || "Instructor";
  const email = session?.user?.email || "";
  const firstName = displayName.trim().split(/\s+/)[0] || "there";
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || "I";
  const avatarUrl = session?.user?.image;
  const avatarImageUrl = avatarUrl && avatarUrl !== failedAvatarUrl ? avatarUrl : null;
  const isDark = theme === "dark";
  const setTheme = (next: "light" | "dark") => {
    if (theme !== next) toggle();
  };

  // The account menu closes on an outside press or Escape; the sign-out
  // confirmation it opens sits outside it, so presses there are ignored.
  useEffect(() => {
    if (!profileOpen) return;
    function onPointer(event: MouseEvent) {
      const target = event.target as Element | null;
      if (profileRef.current?.contains(target as Node)) return;
      if (target?.closest?.("[data-keep-popover]")) return;
      setProfileOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape" || document.querySelector("[data-keep-popover]")) return;
      setProfileOpen(false);
      profileButtonRef.current?.focus();
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  return (
    <header className="lms-top sticky top-0 z-30 px-2 sm:px-4 lg:px-6">
      <div className="relative flex h-[var(--lms-top)] items-center justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls="dashboard-rail"
            className="lms-icon-btn lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="m-0 min-w-0 truncate text-[1.05rem] max-[359px]:text-[0.88rem] font-semibold tracking-[-0.01em] text-ink">
            {getPageTitle(pathname)}
          </p>
        </div>

        <div className="flex flex-none items-center justify-end gap-0.5 max-[359px]:gap-0 sm:gap-1">
          <Link
            href="/dashboard/community"
            aria-label={`Community chat${counts.community ? `, ${counts.community} unread` : ""}`}
            title="Community chat"
            className="lms-icon-btn"
          >
            <IconChatBubble className="lms-duo h-[21px] w-[21px]" size={21} />
            {counts.community > 0 && (
              <span className="lms-dot" aria-hidden="true">
                {badgeLabel(counts.community)}
              </span>
            )}
          </Link>

          <NotificationCenter />

          <div className="relative ml-1 max-[359px]:ml-0" ref={profileRef}>
            <button
              ref={profileButtonRef}
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              aria-expanded={profileOpen}
              aria-haspopup="dialog"
              aria-controls="account-menu"
              aria-label={`Account: ${displayName}`}
              title={email ? `${displayName} (${email})` : displayName}
              className="grid h-11 w-11 cursor-pointer place-items-center rounded-full"
            >
              <Avatar
                url={avatarImageUrl}
                initial={avatarInitial}
                size="h-8 w-8 text-[0.8rem]"
                onError={() => setFailedAvatarUrl(avatarImageUrl)}
              />
            </button>

            {profileOpen && (
              <div
                id="account-menu"
                role="dialog"
                aria-label="Account"
                className="lms-popover lms-gpop"
                style={{ "--pop-w": "23rem" } as React.CSSProperties}
              >
                <div className="lms-scroll overflow-y-auto overscroll-contain p-2">
                  {/* Who is signed in, in the manner of a Google account card */}
                  <div className="relative flex flex-col items-center px-4 pb-5 pt-1 text-center">
                    <p className="m-0 max-w-full truncate px-9 text-[0.82rem] font-medium leading-9 text-ink-2">
                      {email || displayName}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        profileButtonRef.current?.focus();
                      }}
                      aria-label="Close account menu"
                      className="lms-gpop-x absolute right-0 top-0"
                    >
                      <X className="h-[18px] w-[18px]" />
                    </button>
                    <div className="relative mt-3">
                      <Avatar
                        url={avatarImageUrl}
                        initial={avatarInitial}
                        size="h-[76px] w-[76px] text-[1.8rem]"
                        large
                        onError={() => setFailedAvatarUrl(avatarImageUrl)}
                      />
                      <Link
                        href="/dashboard/settings"
                        onClick={() => setProfileOpen(false)}
                        aria-label="Change profile photo"
                        className="absolute -bottom-0.5 -right-0.5 grid h-8 w-8 place-items-center rounded-full bg-[var(--lms-gpop-card)] text-ink-2 shadow-[0_0_0_2px_var(--lms-gpop-bg),0_1px_3px_rgba(0,0,0,0.18)] transition-colors hover:text-ink"
                      >
                        <Camera className="h-4 w-4" strokeWidth={2} />
                      </Link>
                    </div>
                    <p className="m-0 mt-3 text-[1.4rem] font-normal tracking-[-0.01em] text-ink">Hi, {firstName}!</p>
                    <p className="m-0 mt-0.5 text-[0.82rem] text-ink-3">{primaryRoleLabel(access)}</p>
                    <Link href="/dashboard/settings" onClick={() => setProfileOpen(false)} className="lms-gpop-outline mt-4">
                      Manage your account
                    </Link>
                  </div>

                  <div className="lms-gpop-group flex items-center justify-between gap-3 py-2 pl-[1.1rem] pr-2">
                    <span className="flex items-center gap-[0.9rem] text-[0.9rem] font-medium text-ink">
                      {isDark ? (
                        <Moon className="h-[1.15rem] w-[1.15rem] text-ink-2" strokeWidth={1.9} />
                      ) : (
                        <Sun className="h-[1.15rem] w-[1.15rem] text-ink-2" strokeWidth={1.9} />
                      )}
                      Appearance
                    </span>
                    <div role="radiogroup" aria-label="Appearance" className="grid grid-cols-2 rounded-full bg-ink/[0.06] p-[3px] dark:bg-white/[0.07]">
                      {(
                        [
                          { value: "light", label: "Light" },
                          { value: "dark", label: "Dark" },
                        ] as const
                      ).map(({ value, label }) => {
                        const active = (value === "dark") === isDark;
                        return (
                          <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setTheme(value)}
                            className={`h-8 cursor-pointer rounded-full px-3.5 text-[0.8rem] font-semibold transition-[background-color,color,box-shadow] duration-200 ${
                              active
                                ? "bg-card text-ink shadow-[0_1px_2px_rgba(0,0,0,0.14)] dark:bg-[#3a3e3c]"
                                : "text-ink-3 hover:text-ink"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lms-gpop-split mt-1">
                    <Link href="/" onClick={() => setProfileOpen(false)} className="lms-gpop-pill">
                      <Globe className="h-[17px] w-[17px]" strokeWidth={1.9} />
                      Website
                    </Link>
                    <LogoutButton variant="pill" />
                  </div>

                  <p className="m-0 flex items-center justify-center gap-2 pb-1.5 pt-3.5 text-[0.75rem] text-ink-3">
                    <Link href="/privacy-policy" onClick={() => setProfileOpen(false)} className="rounded px-1 text-inherit no-underline hover:text-ink">
                      Privacy Policy
                    </Link>
                    <span aria-hidden="true">·</span>
                    <Link href="/terms-of-service" onClick={() => setProfileOpen(false)} className="rounded px-1 text-inherit no-underline hover:text-ink">
                      Terms and Conditions
                    </Link>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
