import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { listEvents, listItems, listNotes } from "@/lib/queries";
import { ItemCard } from "@/components/item-card";
import { NoteCard } from "@/components/note-card";
import { Avatar, Badge, Card, GridSkeleton } from "@/components/ui";
import { logout } from "@/app/actions/auth";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<GridSkeleton count={3} />}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  const user = await requireUser();
  const [items, notes, events] = await Promise.all([
    listItems({ ownerId: user.id, status: "all" }),
    listNotes({ ownerId: user.id }, user.id),
    listEvents({ scope: "mine", ownerId: user.id }, user.id),
  ]);

  return (
    <div className="space-y-8">
      <Card className="flex flex-wrap items-center gap-4">
        <Avatar name={user.name} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">{user.name}</h1>
            {user.role === "admin" && <Badge tone="amber">Admin</Badge>}
          </div>
          <p className="text-sm text-slate-500">
            {user.email} · {user.department} · Year {user.year}
          </p>
        </div>
        <form action={logout}>
          <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Log out
          </button>
        </form>
      </Card>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Posts", value: items.length },
          { label: "Notes", value: notes.length },
          { label: "Events", value: events.length },
        ].map((s) => (
          <Card key={s.label} className="text-center">
            <p className="text-2xl font-bold tabular-nums text-slate-900">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </Card>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">My lost & found posts</h2>
        {items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((i) => (
              <ItemCard key={i.id} item={i} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">You haven&apos;t posted anything yet.</p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">My notes</h2>
        {notes.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((n) => (
              <NoteCard key={n.id} note={n} canDelete />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No notes uploaded yet.</p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">My events</h2>
        {events.length ? (
          <Card className="divide-y divide-slate-100 p-0">
            {events.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold text-slate-900">{e.title}</p>
                  <p className="text-xs text-slate-500">
                    {formatDateTime(e.startsAt)} · {e.venue}
                  </p>
                </div>
                <Badge tone={e.status === "approved" ? "emerald" : e.status === "pending" ? "amber" : "rose"}>
                  {e.status === "approved" ? "Live" : e.status === "pending" ? "Waiting" : "Not approved"}
                </Badge>
              </div>
            ))}
          </Card>
        ) : (
          <p className="text-sm text-slate-500">No events proposed yet.</p>
        )}
      </section>
    </div>
  );
}
