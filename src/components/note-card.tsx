import type { NoteCardData } from "@/lib/queries";
import { deleteNote, toggleLike } from "@/app/actions/notes";
import { timeAgo, cn } from "@/lib/utils";
import { Badge } from "./ui";
import { Icon } from "./icons";
import { ConfirmButton } from "./confirm-button";

function size(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function NoteCard({ note, canDelete }: { note: NoteCardData; canDelete: boolean }) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-600">
          <Icon name="book" />
        </span>
        <div className="min-w-0">
          <h3 className="line-clamp-2 font-semibold text-slate-900">{note.title}</h3>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <Badge tone="sky">{note.subject}</Badge>
            <Badge>Sem {note.semester}</Badge>
          </div>
        </div>
      </div>
      {note.description && <p className="mt-3 line-clamp-2 text-sm text-slate-600">{note.description}</p>}
      <p className="mt-3 text-xs text-slate-500">
        by {note.owner.name} · {timeAgo(note.createdAt)} · PDF {size(note.fileSize)}
      </p>
      <div className="mt-auto flex items-center gap-2 pt-4">
        <a
          href={`/api/notes/${note.id}/download`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          <Icon name="download" className="h-4 w-4" />
          Open · {note.downloads}
        </a>
        <form action={toggleLike.bind(null, note.id)}>
          <button
            aria-pressed={note.likedByMe}
            aria-label={note.likedByMe ? "Unlike" : "Like"}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-semibold",
              note.likedByMe ? "border-rose-200 bg-rose-50 text-rose-600" : "border-slate-200 text-slate-600 hover:bg-slate-50",
            )}
          >
            <Icon name="heart" className="h-4 w-4" />
            {note.likes}
          </button>
        </form>
        {canDelete && (
          <form action={deleteNote.bind(null, note.id)}>
            <ConfirmButton message="Delete these notes?">Delete</ConfirmButton>
          </form>
        )}
      </div>
    </div>
  );
}
