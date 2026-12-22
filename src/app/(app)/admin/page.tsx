import type { Metadata } from "next";
import { Suspense } from "react";
import { canModerate, requireAdmin } from "@/lib/auth";
import { getAdminStats, listEvents, listUsers } from "@/lib/queries";
import { setEventStatus } from "@/app/actions/events";
import { toggleAdmin, toggleBan } from "@/app/actions/admin";
import { Badge, Card, GridSkeleton, PageHeader } from "@/components/ui";
import { ColumnChart, HorizontalBars } from "@/components/charts";
import { inputClassServer } from "@/components/styles";
import { formatDate, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <>
      <PageHeader title="Admin dashboard" subtitle="Keep Campus Connect safe and useful." />
      <Suspense fallback={<GridSkeleton count={3} />}>
        <AdminContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function AdminContent({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const q = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const fullAccess = canModerate(admin);
  const [stats, pending, users] = await Promise.all([
    getAdminStats(),
    listEvents({ scope: "pending" }, admin.id),
    listUsers(q, { hideEmails: !fullAccess }),
  ]);

  const tiles = [
    { label: "Students", value: stats.users },
    { label: "Lost & found posts", value: stats.items, note: `${stats.resolvedItems} resolved` },
    { label: "Notes shared", value: stats.notes, note: `${stats.downloads} downloads` },
    { label: "Live events", value: stats.events, note: `${stats.pendingEvents} waiting` },
  ];
  const resolveRate = stats.items ? Math.round((stats.resolvedItems / stats.items) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((t) => (
          <Card key={t.label}>
            <p className="text-sm text-slate-500">{t.label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900">{t.value}</p>
            {t.note && <p className="mt-1 text-xs text-slate-500">{t.note}</p>}
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-slate-900">New sign-ups, last 14 days</h2>
          <p className="mb-8 text-xs text-slate-500">Hover a bar to see the day.</p>
          <ColumnChart data={stats.signups} label="Sign-ups per day" />
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-900">Lost & found by category</h2>
          <p className="mb-4 text-xs text-slate-500">{resolveRate}% of posts are resolved.</p>
          <HorizontalBars data={stats.byCategory} />
        </Card>
      </div>

      <Card>
        <h2 className="font-semibold text-slate-900">Events waiting for approval ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">All caught up.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {pending.map((e) => (
              <li key={e.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">{e.title}</p>
                  <p className="text-xs text-slate-500">
                    {formatDateTime(e.startsAt)} · {e.venue} · by {e.owner.name}
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{e.description}</p>
                </div>
                {!fullAccess && !e.owner.isDemo ? (
                  <p className="text-xs text-slate-400">Read-only in demo</p>
                ) : (
                <div className="flex gap-2">
                  <form action={setEventStatus.bind(null, e.id, "approved")}>
                    <button className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-500">
                      Approve
                    </button>
                  </form>
                  <form action={setEventStatus.bind(null, e.id, "rejected")}>
                    <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                      Reject
                    </button>
                  </form>
                </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <h2 className="font-semibold text-slate-900">Users</h2>
          <form className="flex gap-2">
            <input name="q" defaultValue={q} placeholder={fullAccess ? "Search name or email" : "Search name"} aria-label="Search users" className={inputClassServer} />
            <button className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">Search</button>
          </form>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-y border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Name</th>
                <th className="px-5 py-2.5 font-semibold">Department</th>
                <th className="px-5 py-2.5 font-semibold">Joined</th>
                <th className="px-5 py-2.5 font-semibold">Status</th>
                <th className="px-5 py-2.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3">
                    <p className="font-medium text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-5 py-3 text-slate-600">
                    {u.department} · Y{u.year}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{formatDate(u.createdAt)}</td>
                  <td className="px-5 py-3">
                    <div className="flex gap-1.5">
                      {u.role === "admin" && <Badge tone="amber">Admin</Badge>}
                      {u.banned ? <Badge tone="rose">Blocked</Badge> : <Badge tone="emerald">Active</Badge>}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    {u.id === admin.id ? (
                      <p className="text-right text-xs text-slate-400">You</p>
                    ) : !fullAccess ? (
                      <p className="text-right text-xs text-slate-400">Read-only in demo</p>
                    ) : (
                      <div className="flex justify-end gap-2">
                        <form action={toggleAdmin.bind(null, u.id)}>
                          <button className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            {u.role === "admin" ? "Remove admin" : "Make admin"}
                          </button>
                        </form>
                        <form action={toggleBan.bind(null, u.id)}>
                          <button
                            className={
                              u.banned
                                ? "rounded-lg border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                                : "rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                            }
                          >
                            {u.banned ? "Unblock" : "Block"}
                          </button>
                        </form>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
