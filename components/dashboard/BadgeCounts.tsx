"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type BadgeCounts = { community: number };

type OverviewCounts = {
  unread_notifications_count?: number;
  unread_community_messages_count?: number;
};

const empty: BadgeCounts = { community: 0 };
const POLL_MS = 30_000;

const BadgeCountsContext = createContext<BadgeCounts>(empty);

/** Unread counts shown on the sidebar, top bar and mobile tab bar. */
export function useBadgeCounts() {
  return useContext(BadgeCountsContext);
}

export function badgeLabel(count: number) {
  return count > 99 ? "99+" : String(count);
}

export function BadgeCountsProvider({ children }: { children: React.ReactNode }) {
  const [counts, setCounts] = useState<BadgeCounts>(empty);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      try {
        const res = await fetch("/api/proxy/community/unread-count");
        const json = await res.json().catch(() => ({}));
        if (!cancelled && res.ok) setCounts({ community: Math.max(0, Number(json?.data?.total_unread) || 0) });
      } catch {
        // Badges are additive; navigation stays usable if this fails.
      }
    }

    function handleOverviewCounts(event: Event) {
      const unread = (event as CustomEvent<OverviewCounts>).detail?.unread_community_messages_count;
      if (typeof unread === "number") setCounts({ community: Math.max(0, unread) });
    }

    refresh();
    const interval = setInterval(refresh, POLL_MS);
    window.addEventListener("community:unread-refresh", refresh);
    window.addEventListener("dashboard:overview-counts", handleOverviewCounts);
    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener("community:unread-refresh", refresh);
      window.removeEventListener("dashboard:overview-counts", handleOverviewCounts);
    };
  }, []);

  return <BadgeCountsContext.Provider value={counts}>{children}</BadgeCountsContext.Provider>;
}
