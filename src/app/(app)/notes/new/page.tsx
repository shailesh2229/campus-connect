import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";
import { NewNoteForm } from "./new-note-form";

export const metadata: Metadata = { title: "Upload notes" };

export default function NewNotePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/notes" className="text-sm font-medium text-slate-500 hover:text-slate-900">
        ← Back to Notes
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Upload notes</h1>
      <p className="mt-1 text-sm text-slate-500">Share a PDF (up to 4 MB). Only upload your own notes.</p>
      <Card className="mt-6">
        <NewNoteForm />
      </Card>
    </div>
  );
}
