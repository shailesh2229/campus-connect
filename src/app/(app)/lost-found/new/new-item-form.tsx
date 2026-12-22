"use client";

import { useActionState, useState } from "react";
import { createItem } from "@/app/actions/items";
import { Field, FormError, SubmitButton, inputClass } from "@/components/form";
import { ITEM_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function NewItemForm() {
  const [state, action] = useActionState(createItem, undefined);
  const v = state?.values; // refill fields after an error (React resets the form)
  const [kind, setKind] = useState<"lost" | "found">("lost");
  const [preview, setPreview] = useState<string | null>(null);
  const err = state?.fieldErrors;

  return (
    <form action={action} className="space-y-5">
      <FormError message={state?.error} />

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-slate-700">I have…</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["lost", "found"] as const).map((k) => (
            <label
              key={k}
              className={cn(
                "cursor-pointer rounded-xl border-2 px-4 py-3 text-center text-sm font-semibold transition",
                kind === k
                  ? k === "lost"
                    ? "border-rose-400 bg-rose-50 text-rose-700"
                    : "border-emerald-400 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 text-slate-600 hover:border-slate-300",
              )}
            >
              <input
                type="radio"
                name="kind"
                value={k}
                checked={kind === k}
                onChange={() => setKind(k)}
                className="sr-only"
              />
              {k === "lost" ? "Lost something" : "Found something"}
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Title" name="title" errors={err?.title}>
        <input id="title" name="title" defaultValue={v?.title} required maxLength={80} placeholder="e.g. Black boAt earphones" className={inputClass} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" name="category" errors={err?.category}>
          <select key={v?.category} id="category" name="category" required defaultValue={v?.category ?? ""} className={inputClass}>
            <option value="" disabled>
              Select…
            </option>
            {ITEM_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label={kind === "lost" ? "Date lost" : "Date found"} name="date" errors={err?.date}>
          <input id="date" name="date" defaultValue={v?.date} type="date" required className={inputClass} />
        </Field>
      </div>

      <Field label="Where?" name="location" errors={err?.location}>
        <input id="location" name="location" defaultValue={v?.location} required maxLength={80} placeholder="e.g. Library, 2nd floor" className={inputClass} />
      </Field>

      <Field label="Details" name="description" errors={err?.description}>
        <textarea
          id="description"
          name="description"
          defaultValue={v?.description}
          required
          rows={4}
          maxLength={1000}
          placeholder="Colour, brand, anything that helps identify it…"
          className={inputClass}
        />
      </Field>

      <Field label="Photo (optional)" name="photo" errors={err?.photo} hint="JPG, PNG or WebP, up to 2 MB.">
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setPreview(f ? URL.createObjectURL(f) : null);
          }}
          className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
        />
      </Field>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file
        <img src={preview} alt="Selected photo preview" className="h-40 rounded-xl object-cover" />
      )}

      <SubmitButton className="w-full sm:w-auto" pendingText="Posting…">
        Post item
      </SubmitButton>
    </form>
  );
}
