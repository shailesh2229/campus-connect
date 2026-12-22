import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader, EmptyState, GridSkeleton } from "@/components/ui";
import { ItemCard } from "@/components/item-card";
import { inputClassServer } from "@/components/styles";
import { requireUser } from "@/lib/auth";
import { listItems } from "@/lib/queries";
import { ITEM_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Lost & Found" };

export default function LostFoundPage({ searchParams }: PageProps<"/lost-found">) {
  return (
    <>
      <PageHeader
        title="Lost & Found"
        subtitle="Lost something on campus, or found something that isn't yours?"
        action={{ href: "/lost-found/new", label: "Post an item" }}
      />
      <Suspense fallback={<GridSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

async function Results({ searchParams }: { searchParams: PageProps<"/lost-found">["searchParams"] }) {
  await requireUser();
  const sp = await searchParams;
  const f = { q: one(sp.q), kind: one(sp.kind), category: one(sp.category), status: one(sp.status) ?? "open" };
  const items = await listItems(f);

  const tab = (kind?: string) => {
    const p = new URLSearchParams();
    if (kind) p.set("kind", kind);
    if (f.q) p.set("q", f.q);
    if (f.category) p.set("category", f.category);
    if (f.status) p.set("status", f.status);
    return `/lost-found?${p}`;
  };

  return (
    <>
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap gap-2">
          {[
            { label: "All", kind: undefined },
            { label: "Lost", kind: "lost" },
            { label: "Found", kind: "found" },
          ].map((t) => (
            <Link
              key={t.label}
              href={tab(t.kind)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-semibold",
                f.kind === t.kind || (!f.kind && !t.kind)
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100",
              )}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <form className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
          {f.kind && <input type="hidden" name="kind" value={f.kind} />}
          <input
            name="q"
            defaultValue={f.q}
            placeholder="Search title, details or place…"
            aria-label="Search"
            className={inputClassServer}
          />
          <select name="category" defaultValue={f.category ?? ""} aria-label="Category" className={inputClassServer}>
            <option value="">All categories</option>
            {ITEM_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select name="status" defaultValue={f.status} aria-label="Status" className={inputClassServer}>
            <option value="open">Still open</option>
            <option value="resolved">Resolved</option>
            <option value="all">All</option>
          </select>
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
            Search
          </button>
        </form>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon="search"
          title="No items found"
          text="Try a different search, or be the first to post."
          action={{ href: "/lost-found/new", label: "Post an item" }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </>
  );
}
