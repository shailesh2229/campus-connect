"use client";

import { useActionState } from "react";
import { signup } from "@/app/actions/auth";
import { Field, FormError, SubmitButton, inputClass } from "@/components/form";
import { DEPARTMENTS } from "@/lib/constants";

export function SignupForm() {
  const [state, action] = useActionState(signup, undefined);
  const v = state?.values; // refill fields after an error (React resets the form)
  const err = state?.fieldErrors;
  return (
    <form action={action} className="space-y-4">
      <FormError message={state?.error} />
      <Field label="Full name" name="name" errors={err?.name}>
        <input id="name" name="name" defaultValue={v?.name} autoComplete="name" required className={inputClass} />
      </Field>
      <Field label="Email" name="email" errors={err?.email}>
        <input id="email" name="email" defaultValue={v?.email} type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <Field label="Department" name="department" errors={err?.department}>
            <select key={v?.department} id="department" name="department" required defaultValue={v?.department ?? ""} className={inputClass}>
              <option value="" disabled>
                Select…
              </option>
              {DEPARTMENTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Year" name="year" errors={err?.year}>
          <select key={v?.year} id="year" name="year" required defaultValue={v?.year ?? ""} className={inputClass}>
            <option value="" disabled>
              –
            </option>
            {[1, 2, 3, 4].map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field
        label="Password"
        name="password"
        errors={err?.password}
        hint="At least 8 characters, with a letter and a number."
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          className={inputClass}
        />
      </Field>
      <SubmitButton className="w-full" pendingText="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}
