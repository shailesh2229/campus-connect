import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader, EmptyState, ListSkeleton, Badge } from "@/components/ui";
import { Icon } from "@/components/icons";
import { ConfirmButton } from "@/components/confirm-button";
import { requireUser } from "@/lib/auth";
import { listEvents, type EventCardData } from "@/lib/queries";
import { deleteEvent, toggleRsvp } from "@/app/actions/events";
import { cn, dateParts, formatTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Events" };

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "mine", label: "My events" },
] as const;

export default function EventsPage({ searchParams }: PageProps<"/events">) {
  return (
    <>
      <PageHeader
        title="Campus Events"
        subtitle="Workshops, fests, hackathons and club meetups."
        action={{ href: "/events/new", label: "Propose event" }}
      />
      <Suspense fallback={<ListSkeleton />}>
        <EventList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function EventList({ searchParams }: { searchParams: PageProps<"/events">["searchParams"] }) {
  const user = await requireUser();
  const sp = await searchParams;
  const tabParam = Array.isArray(sp.tab) ? sp.tab[0] : sp.tab;
  const tab = TABS.find((t) => t.key === tabParam)?.key ?? "upcoming";
  const events = await listEvents({ scope: tab, ownerId: user.id }, user.id);

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/events?tab=${t.key}`}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold",
              tab === t.key ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100",
            )}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon="calendar"
          title={tab === "mine" ? "You haven't proposed any events" : "No events here yet"}
          text="Clubs and students can propose events. An admin approves them before they go live."
          action={{ href: "/events/new", label: "Propose event" }}
        />
      ) : (
        <div className="space-y-4">
          {events.map((e) => (
            <EventRow
              key={e.id}
              event={e}
              canDelete={e.owner.id === user.id || user.role === "admin"}
              past={tab === "past"}
            />
          ))}
        </div>
      )}
    </>
  );
}

function EventRow({ event: e, canDelete, past }: { event: EventCardData; canDelete: boolean; past: boolean }) {
  const { month, day } = dateParts(e.startsAt);
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">
      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-amber-50 text-center leading-tight text-amber-700">
        <span className="text-xs font-semibold uppercase">{month}</span>
        <span className="text-2xl font-bold">{day}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold text-slate-900">{e.title}</h2>
          {e.status === "pending" && <Badge tone="amber">Waiting for approval</Badge>}
          {e.status === "rejected" && <Badge tone="rose">Not approved</Badge>}
        </div>
        <p className="mt-1 text-sm text-slate-500">
          {formatTime(e.startsAt)} · {e.venue}
          {e.club && ` · ${e.club}`}
        </p>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{e.description}</p>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-500">
          <Icon name="users" className="h-4 w-4" /> {e.attendees} going · by {e.owner.name}
        </p>
      </div>
      <div className="flex shrink-0 items-start gap-2 sm:flex-col sm:items-stretch">
        {e.status === "approved" && !past && (
          <form action={toggleRsvp.bind(null, e.id)}>
            <button
              className={cn(
                "w-full rounded-lg px-4 py-2 text-sm font-semibold",
                e.goingByMe
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "bg-indigo-600 text-white hover:bg-indigo-500",
              )}
            >
              {e.goingByMe ? "✓ Going" : "I'm going"}
            </button>
          </form>
        )}
        {canDelete && (
          <form action={deleteEvent.bind(null, e.id)}>
            <ConfirmButton message="Delete this event?">Delete</ConfirmButton>
          </form>
        )}
      </div>
    </article>
  );
}
