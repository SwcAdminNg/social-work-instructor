import { NotificationInbox } from "@/components/dashboard/notifications/NotificationInbox";
import type {
  NotificationItem,
  NotificationListMeta,
} from "@/components/dashboard/notifications/types";
import { normalizeNotification } from "@/components/dashboard/notifications/utils";
import { fetchApi } from "@/lib/fetchApi";

export const metadata = {
  title: "Notifications | Social Work Nigeria Instructor",
};

async function getNotifications(): Promise<{
  items: NotificationItem[];
  meta?: NotificationListMeta;
  error: string | null;
}> {
  try {
    const res = await fetchApi("/notifications?page=1&page_size=20", {
      cache: "no-store",
    });
    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      return {
        items: [],
        meta: undefined,
        error: json?.message || "Unable to load notifications.",
      };
    }

    return {
      items: Array.isArray(json?.data)
        ? json.data
            .map((item: unknown) => normalizeNotification(item))
            .filter((item: NotificationItem | null): item is NotificationItem =>
              Boolean(item),
            )
        : [],
      meta: json?.meta,
      error: null,
    };
  } catch {
    return {
      items: [],
      meta: undefined,
      error: "Unable to load notifications.",
    };
  }
}

export default async function NotificationsPage() {
  const { items, meta, error } = await getNotifications();

  return (
    <>
      {error && (
        <div role="alert" className="mx-auto mb-4 max-w-[880px] rounded-[18px] bg-clay-wash px-5 py-3.5 text-sm font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--sw-clay)_35%,transparent)]">
          {error}
        </div>
      )}
      <NotificationInbox initialItems={items} initialMeta={meta} />
    </>
  );
}
