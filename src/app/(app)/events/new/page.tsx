import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";
import { NewEventForm } from "./new-event-form";

export const metadata: Metadata = { title: "Propose an event" };

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/events" className="text-sm font-medium text-slate-500 hover:text-slate-900">
        ← Back to Events
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Propose an event</h1>
      <p className="mt-1 text-sm text-slate-500">An admin will check it before it appears for everyone.</p>
      <Card className="mt-6">
        <NewEventForm />
      </Card>
    </div>
  );
}
