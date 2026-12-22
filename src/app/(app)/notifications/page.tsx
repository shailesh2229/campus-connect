import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { listNotifications } from "@/lib/queries";
import { markAllNotificationsRead, openNotification } from "@/app/actions/notifications";
import { EmptyState, ListSkeleton, PageHeader } from "@/components/ui";
import { KindBadge, matchLabel } from "@/components/item-card";
import { Icon } from "@/components/icons";
import { cn, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Notifications" subtitle="We tell you when a new post may match one of yours." />
      <Suspense fallback={<ListSkeleton />}>
        <NotificationList />
      </Suspense>
    </div>
  );
}

async function NotificationList() {
  const user = await requireUser();
  const notifications = await listNotifications(user.id);

  if (notifications.length === 0) {
    return (
      <EmptyState
        icon="bell"
        title="Nothing yet"
        text="Post a lost or found item. When someone posts something similar, it shows up here."
        action={{ href: "/lost-found/new", label: "Post an item" }}
      />
    );
  }

  const unread = notifications.filter((n) => !n.read).length;
  return (
    <div className="space-y-3">
      {unread > 0 && (
        <form action={markAllNotificationsRead} className="flex justify-end">
          <button className="text-sm font-semibold text-indigo-600 hover:underline">Mark all as read ({unread})</button>
        </form>
      )}
      <ul className="space-y-3">
        {notifications.map((n) => (
          <li key={n.id}>
            <form action={openNotification.bind(null, n.id)}>
              <button
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition hover:shadow-md",
                  n.read ? "border-slate-200 bg-white" : "border-indigo-200 bg-indigo-50/60",
                )}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-indigo-600 ring-1 ring-slate-200">
                  <Icon name="sparkles" className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{matchLabel(n.score)}</span>
                    <KindBadge kind={n.matched.kind} />
                    {!n.read && <span className="h-2 w-2 rounded-full bg-indigo-600" aria-label="New" />}
                  </span>
                  <span className="mt-1 block text-sm text-slate-700">
                    &ldquo;{n.matched.title}&rdquo; at {n.matched.location} may be your{" "}
                    {n.item.kind === "lost" ? "lost" : "found"} item &ldquo;{n.item.title}&rdquo;.
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">{timeAgo(n.createdAt)}</span>
                </span>
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
