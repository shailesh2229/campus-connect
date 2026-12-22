import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui";
import { NewItemForm } from "./new-item-form";

export const metadata: Metadata = { title: "Post an item" };

export default function NewItemPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/lost-found" className="text-sm font-medium text-slate-500 hover:text-slate-900">
        ← Back to Lost & Found
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Post a lost or found item</h1>
      <p className="mt-1 text-sm text-slate-500">
        Add a clear title, where it happened and a photo if you have one. Don&apos;t share phone numbers — people
        can message you inside the app.
      </p>
      <Card className="mt-6">
        <NewItemForm />
      </Card>
    </div>
  );
}
