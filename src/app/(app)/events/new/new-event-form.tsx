"use client";

import { useActionState } from "react";
import { createEvent } from "@/app/actions/events";
import { Field, FormError, SubmitButton, inputClass } from "@/components/form";

export function NewEventForm() {
  const [state, action] = useActionState(createEvent, undefined);
  const err = state?.fieldErrors;
  return (
    <form
      action={(fd) => {
        // send the browser's timezone so the server stores the right time
        fd.set("tzOffset", String(new Date().getTimezoneOffset()));
        return action(fd);
      }}
      className="space-y-5"
    >
      <FormError message={state?.error} />
      <Field label="Event name" name="title" errors={err?.title}>
        <input id="title" name="title" required maxLength={100} placeholder="e.g. Intro to Git workshop" className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Club / organiser (optional)" name="club" errors={err?.club}>
          <input id="club" name="club" maxLength={60} placeholder="e.g. Coding Club" className={inputClass} />
        </Field>
        <Field label="Venue" name="venue" errors={err?.venue}>
          <input id="venue" name="venue" required maxLength={80} placeholder="e.g. Seminar Hall A" className={inputClass} />
        </Field>
      </div>
      <Field label="Date and time" name="startsAt" errors={err?.startsAt}>
        <input id="startsAt" name="startsAt" type="datetime-local" required className={inputClass} />
      </Field>
      <Field label="Description" name="description" errors={err?.description}>
        <textarea
          id="description"
          name="description"
          required
          rows={5}
          maxLength={1500}
          placeholder="What will happen, who should come, what to bring…"
          className={inputClass}
        />
      </Field>
      <SubmitButton pendingText="Sending…">Submit for approval</SubmitButton>
    </form>
  );
}
