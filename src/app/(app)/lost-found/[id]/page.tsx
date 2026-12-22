import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { canManage as canManageContent, requireUser } from "@/lib/auth";
import { findMatches, getItem } from "@/lib/queries";
import { contactOwner, deleteItem, toggleResolved } from "@/app/actions/items";
import { ItemCard, ItemPhoto, KindBadge } from "@/components/item-card";
import { Avatar, Badge, Card } from "@/components/ui";
import { Icon } from "@/components/icons";
import { ConfirmButton } from "@/components/confirm-button";
import { formatDate, timeAgo } from "@/lib/utils";

export default function ItemPage({ params }: PageProps<"/lost-found/[id]">) {
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/lost-found" className="text-sm font-medium text-slate-500 hover:text-slate-900">
        ← Back to Lost & Found
      </Link>
      <Suspense fallback={<div className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-200/60" />}>
        <ItemDetails params={params} />
      </Suspense>
      <Suspense fallback={null}>
        <PossibleMatches params={params} />
      </Suspense>
    </div>
  );
}

async function ItemDetails({ params }: { params: PageProps<"/lost-found/[id]">["params"] }) {
  const user = await requireUser();
  const { id } = await params;
  const item = await getItem(id);
  if (!item) notFound();

  const isOwner = item.owner.id === user.id;
  const canManage = canManageContent(user, item.owner.id);

  return (
    <div className="mt-4 grid gap-6 md:grid-cols-[1.1fr_1fr]">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <ItemPhoto item={item} className="h-72 w-full md:h-full md:min-h-96" />
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <KindBadge kind={item.kind} />
          <Badge tone="indigo">{item.category}</Badge>
          {item.status === "resolved" ? <Badge tone="slate">Resolved</Badge> : <Badge tone="amber">Open</Badge>}
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{item.title}</h1>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-slate-100 p-3">
            <dt className="text-slate-500">Where</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{item.location}</dd>
          </div>
          <div className="rounded-xl bg-slate-100 p-3">
            <dt className="text-slate-500">{item.kind === "lost" ? "Lost on" : "Found on"}</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{formatDate(item.date)}</dd>
          </div>
        </dl>

        <p className="whitespace-pre-line leading-relaxed text-slate-700">{item.description}</p>

        <Card className="flex items-center gap-3 p-4">
          <Avatar name={item.owner.name} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900">{isOwner ? "You" : item.owner.name}</p>
            <p className="text-xs text-slate-500">Posted {timeAgo(item.createdAt)}</p>
          </div>
          {!isOwner && item.status === "open" && (
            <form action={contactOwner.bind(null, item.id)}>
              <button className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
                <Icon name="chat" className="h-4 w-4" />
                {item.kind === "lost" ? "I found it" : "It's mine"}
              </button>
            </form>
          )}
        </Card>

        {canManage && (
          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
            <form action={toggleResolved.bind(null, item.id)}>
              <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <Icon name="check" className="h-4 w-4" />
                {item.status === "open" ? "Mark as resolved" : "Reopen"}
              </button>
            </form>
            <form action={deleteItem.bind(null, item.id)}>
              <ConfirmButton message="Delete this post? This cannot be undone.">Delete</ConfirmButton>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

// Smart matching: lost posts show similar found posts, and the other way round.
async function PossibleMatches({ params }: { params: PageProps<"/lost-found/[id]">["params"] }) {
  await requireUser();
  const { id } = await params;
  const item = await getItem(id);
  if (!item || item.status !== "open") return null;
  const matches = await findMatches(item);

  return (
    <section className="mt-10" aria-labelledby="matches-heading">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
          <Icon name="sparkles" className="h-5 w-5" />
        </span>
        <h2 id="matches-heading" className="text-lg font-bold text-slate-900">
          Possible matches
        </h2>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        {item.kind === "lost" ? "Found" : "Lost"} posts in {item.category} with similar words, place and date.
      </p>
      {matches.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
          No matches yet. We&apos;ll notify the owner when a similar post appears.
        </p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {matches.map((m) => (
            <ItemCard key={m.id} item={m} score={m.score} />
          ))}
        </div>
      )}
    </section>
  );
}
