import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { listEvents, listItems, listNotes } from "@/lib/queries";
import { ItemCard } from "@/components/item-card";
import { Card, GridSkeleton } from "@/components/ui";
import { Icon } from "@/components/icons";
import { dateParts, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Home" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<GridSkeleton count={6} />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const user = await requireUser();
  const [items, events, notes] = await Promise.all([
    listItems({ status: "open" }, 3),
    listEvents({ scope: "upcoming" }, user.id, 3),
    listNotes({ sort: "popular" }, user.id, 4),
  ]);

  const quick = [
    { href: "/lost-found/new", label: "Post lost / found", icon: "search" as const, tone: "bg-rose-50 text-rose-600" },
    { href: "/notes/new", label: "Upload notes", icon: "book" as const, tone: "bg-sky-50 text-sky-600" },
    { href: "/events/new", label: "Propose an event", icon: "calendar" as const, tone: "bg-amber-50 text-amber-600" },
    { href: "/messages", label: "Open messages", icon: "chat" as const, tone: "bg-indigo-50 text-indigo-600" },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-indigo-600 to-sky-500 p-6 text-white shadow-lg sm:p-8">
        <p className="text-sm font-medium text-indigo-100">
          {user.department} · Year {user.year}
        </p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Hi {user.name.split(" ")[0]}, what&apos;s up on campus?</h1>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quick.map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="flex items-center gap-3 rounded-2xl bg-white p-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5"
            >
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${q.tone}`}>
                <Icon name={q.icon} />
              </span>
              {q.label}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle title="Recently lost & found" href="/lost-found" />
        {items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((i) => (
              <ItemCard key={i.id} item={i} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Nothing posted yet.</p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <SectionTitle title="Upcoming events" href="/events" />
          <Card className="divide-y divide-slate-100 p-0">
            {events.length === 0 && <p className="p-5 text-sm text-slate-500">No upcoming events.</p>}
            {events.map((e) => (
              <Link key={e.id} href="/events" className="flex items-center gap-4 p-4 hover:bg-slate-50">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-50 text-center leading-tight text-amber-700">
                  <span className="text-[10px] font-semibold uppercase">{dateParts(e.startsAt).month}</span>
                  <span className="text-lg font-bold">{dateParts(e.startsAt).day}</span>
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-1 font-semibold text-slate-900">{e.title}</p>
                  <p className="text-xs text-slate-500">
                    {formatDateTime(e.startsAt)} · {e.venue} · {e.attendees} going
                  </p>
                </div>
              </Link>
            ))}
          </Card>
        </section>

        <section>
          <SectionTitle title="Popular notes" href="/notes?sort=popular" />
          <Card className="divide-y divide-slate-100 p-0">
            {notes.length === 0 && <p className="p-5 text-sm text-slate-500">No notes shared yet.</p>}
            {notes.map((n) => (
              <a
                key={n.id}
                href={`/api/notes/${n.id}/download`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-4 p-4 hover:bg-slate-50"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-600">
                  <Icon name="book" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 font-semibold text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-500">
                    {n.subject} · Sem {n.semester} · {n.downloads} downloads
                  </p>
                </div>
                <Icon name="download" className="h-4 w-4 text-slate-400" />
              </a>
            ))}
          </Card>
        </section>
      </div>
    </div>
  );
}

function SectionTitle({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <Link href={href} className="text-sm font-semibold text-indigo-600 hover:underline">
        See all →
      </Link>
    </div>
  );
}
