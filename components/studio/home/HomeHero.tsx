"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Inbox, Plus } from "lucide-react";

const noop = () => () => {};

function useClientNow() {
  // Server renders a neutral greeting; the client fills in the time of day.
  const hour = useSyncExternalStore(noop, () => new Date().getHours(), () => -1);
  const today = useSyncExternalStore(
    noop,
    () => new Intl.DateTimeFormat("en-NG", { weekday: "long", day: "numeric", month: "long" }).format(new Date()),
    () => "",
  );
  return { hour, today };
}

function greeting(hour: number) {
  if (hour < 0) return "Welcome back";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function HomeHero({
  firstName,
  summary,
  canCreate,
  showInbox,
  inboxCount,
}: {
  firstName?: string | null;
  summary: React.ReactNode;
  canCreate: boolean;
  showInbox: boolean;
  inboxCount: number;
}) {
  const { hour, today } = useClientNow();
  return (
    <section
      aria-labelledby="home-greeting"
      className="lms-rise flex flex-col gap-5 pt-1 lg:flex-row lg:items-end lg:justify-between lg:gap-10"
    >
      <div className="min-w-0">
        <p className="m-0 min-h-[1.2rem] text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-clay-ink">{today}</p>
        <h1 id="home-greeting" className="sw-display m-0 mt-2 text-[clamp(1.9rem,4vw,2.9rem)] leading-[1.02] text-ink">
          {greeting(hour)}
          {firstName ? (
            <>
              , <span className="sw-em text-accent">{firstName}</span>
            </>
          ) : null}
        </h1>
        <p className="m-0 mt-3 max-w-2xl text-[1rem] leading-relaxed text-ink-2">{summary}</p>
      </div>
      {(canCreate || showInbox) && (
        <div className="flex flex-none flex-wrap gap-2.5">
          {canCreate && (
            <Link href="/dashboard/courses/new" className="lms-btn">
              <Plus className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
              New course
            </Link>
          )}
          {showInbox && (
            <Link href="/dashboard/approval-centre" className="lms-btn lms-btn--quiet">
              <Inbox className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              Open inbox
              {inboxCount > 0 && (
                <span className="min-w-5 rounded-full bg-gold px-1.5 text-center text-[11px] font-bold leading-5 text-[#10231a]">
                  {inboxCount > 99 ? "99+" : inboxCount}
                </span>
              )}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
