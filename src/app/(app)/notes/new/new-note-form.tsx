"use client";

import { useActionState } from "react";
import { createNote } from "@/app/actions/notes";
import { Field, FormError, SubmitButton, inputClass } from "@/components/form";

export function NewNoteForm() {
  const [state, action] = useActionState(createNote, undefined);
  const v = state?.values; // refill fields after an error (React resets the form)
  const err = state?.fieldErrors;
  return (
    <form action={action} className="space-y-5">
      <FormError message={state?.error} />
      <Field label="Title" name="title" errors={err?.title}>
        <input id="title" name="title" defaultValue={v?.title} required maxLength={100} placeholder="e.g. DBMS Unit 3 – Normalization" className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        <Field label="Subject" name="subject" errors={err?.subject}>
          <input id="subject" name="subject" defaultValue={v?.subject} required maxLength={60} placeholder="e.g. DBMS" className={inputClass} />
        </Field>
        <Field label="Semester" name="semester" errors={err?.semester}>
          <select key={v?.semester} id="semester" name="semester" required defaultValue={v?.semester ?? ""} className={inputClass}>
            <option value="" disabled>
              Select…
            </option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Short description (optional)" name="description" errors={err?.description}>
        <textarea id="description" name="description" defaultValue={v?.description} rows={3} maxLength={500} className={inputClass} />
      </Field>
      <Field label="PDF file" name="file" errors={err?.file} hint="PDF only, up to 4 MB.">
        <input
          id="file"
          name="file"
          type="file"
          accept="application/pdf"
          required
          className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
        />
      </Field>
      <SubmitButton pendingText="Uploading…">Upload</SubmitButton>
    </form>
  );
}
