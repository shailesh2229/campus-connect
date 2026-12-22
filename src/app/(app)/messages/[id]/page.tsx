import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Types } from "mongoose";
import { requireUser } from "@/lib/auth";
import { getConversationForUser, getMessages, markRead } from "@/lib/chat";
import { Item, User } from "@/lib/models";
import { Avatar } from "@/components/ui";
import { ChatBox } from "./chat-box";

export default function ConversationPage({ params }: PageProps<"/messages/[id]">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/messages" className="text-sm font-medium text-slate-500 hover:text-slate-900">
        ← All messages
      </Link>
      <Suspense fallback={<div className="mt-4 h-[60vh] animate-pulse rounded-2xl bg-slate-200/60" />}>
        <Conversation params={params} />
      </Suspense>
    </div>
  );
}

async function Conversation({ params }: { params: PageProps<"/messages/[id]">["params"] }) {
  const user = await requireUser();
  const { id } = await params;
  const conv = await getConversationForUser(id, user.id);
  if (!conv) notFound();

  const otherId = conv.members.map(String).find((m) => m !== user.id);
  const [other, item, messages] = await Promise.all([
    otherId ? User.findById(otherId, { name: 1, department: 1 }).lean() : null,
    conv.item ? Item.findById(conv.item, { title: 1, kind: 1 }).lean() : null,
    getMessages(id),
  ]);
  await markRead(id, user.id);

  return (
    <div className="mt-4 flex h-[calc(100dvh-13rem)] min-h-96 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:h-[calc(100dvh-10rem)]">
      <div className="flex items-center gap-3 border-b border-slate-200 p-4">
        <Avatar name={other?.name ?? "?"} />
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">{other?.name ?? "Deleted user"}</p>
          {item ? (
            <Link href={`/lost-found/${String(item._id as Types.ObjectId)}`} className="line-clamp-1 text-xs text-indigo-600 hover:underline">
              About: {item.kind === "lost" ? "Lost" : "Found"} – {item.title}
            </Link>
          ) : (
            <p className="text-xs text-slate-500">{other?.department}</p>
          )}
        </div>
      </div>
      <ChatBox conversationId={id} meId={user.id} initial={messages} />
    </div>
  );
}
