import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, EmptyState, GridSkeleton } from "@/components/ui";
import { NoteCard } from "@/components/note-card";
import { inputClassServer } from "@/components/styles";
import { requireUser } from "@/lib/auth";
import { listNotes } from "@/lib/queries";

export const metadata: Metadata = { title: "Notes" };

export default function NotesPage({ searchParams }: PageProps<"/notes">) {
  return (
    <>
      <PageHeader
        title="Shared Notes"
        subtitle="Notes from your seniors and classmates. Upload yours to help others."
        action={{ href: "/notes/new", label: "Upload notes" }}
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

async function Results({ searchParams }: { searchParams: PageProps<"/notes">["searchParams"] }) {
  const user = await requireUser();
  const sp = await searchParams;
  const f = { q: one(sp.q), semester: one(sp.semester), sort: one(sp.sort) };
  const notes = await listNotes(f, user.id);

  return (
    <>
      <form className="mb-6 grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
        <input
          name="q"
          defaultValue={f.q}
          placeholder="Search title or subject…"
          aria-label="Search notes"
          className={inputClassServer}
        />
        <select name="semester" defaultValue={f.semester ?? ""} aria-label="Semester" className={inputClassServer}>
          <option value="">All semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </select>
        <select name="sort" defaultValue={f.sort ?? "new"} aria-label="Sort" className={inputClassServer}>
          <option value="new">Newest</option>
          <option value="popular">Most downloaded</option>
        </select>
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
          Search
        </button>
      </form>

      {notes.length === 0 ? (
        <EmptyState
          icon="book"
          title="No notes yet"
          text="Be the first to upload notes for this subject."
          action={{ href: "/notes/new", label: "Upload notes" }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((n) => (
            <NoteCard key={n.id} note={n} canDelete={n.owner.id === user.id || user.role === "admin"} />
          ))}
        </div>
      )}
    </>
  );
}
