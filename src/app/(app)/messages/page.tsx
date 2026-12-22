import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader, EmptyState, ListSkeleton, Avatar } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getInbox } from "@/lib/chat";
import { timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Messages" subtitle="Chats start from a Lost & Found post." />
      <Suspense fallback={<ListSkeleton />}>
        <Inbox />
      </Suspense>
    </div>
  );
}

async function Inbox() {
  const user = await requireUser();
  const inbox = await getInbox(user.id);

  if (inbox.length === 0) {
    return (
      <EmptyState
        icon="chat"
        title="No messages yet"
        text="Open a Lost & Found post and tap “I found it” or “It's mine” to start a chat."
        action={{ href: "/lost-found", label: "Browse Lost & Found" }}
      />
    );
  }

  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {inbox.map((c) => (
        <li key={c.id}>
          <Link href={`/messages/${c.id}`} className="flex items-center gap-3 p-4 hover:bg-slate-50">
            <Avatar name={c.other.name} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className={c.unread ? "font-bold text-slate-900" : "font-semibold text-slate-800"}>{c.other.name}</p>
                <span className="shrink-0 text-xs text-slate-400">{timeAgo(c.lastMessageAt)}</span>
              </div>
              <p className={`line-clamp-1 text-sm ${c.unread ? "font-medium text-slate-900" : "text-slate-500"}`}>
                {c.lastMessage || "No messages yet — say hi!"}
              </p>
            </div>
            {c.unread > 0 && (
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-indigo-600 px-1.5 text-xs font-bold text-white">
                {c.unread}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
