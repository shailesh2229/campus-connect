"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";
import { Field, FormError, SubmitButton, inputClass } from "@/components/form";

export function LoginForm() {
  const [state, action] = useActionState(login, undefined);
  const v = state?.values; // refill fields after an error (React resets the form)
  return (
    <form action={action} className="space-y-4">
      <FormError message={state?.error} />
      <Field label="Email" name="email" errors={state?.fieldErrors?.email}>
        <input id="email" name="email" defaultValue={v?.email} type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field label="Password" name="password" errors={state?.fieldErrors?.password}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </Field>
      <SubmitButton className="w-full" pendingText="Logging in…">
        Log in
      </SubmitButton>
    </form>
  );
}
