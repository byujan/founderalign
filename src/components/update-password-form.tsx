"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updatePassword, type AuthState } from "@/app/actions/auth-actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button className="fa-btn block sm:w-auto" type="submit" disabled={pending}>
      {pending ? "Saving…" : "Update password"}
    </button>
  );
}

export function UpdatePasswordForm() {
  const [state, formAction] = useActionState<AuthState, FormData>(updatePassword, {});

  return (
    <form action={formAction} className="flex flex-col gap-4 max-w-md">
      {state.error && <div className="fa-alert err">{state.error}</div>}
      {state.info && <div className="fa-alert info">{state.info}</div>}
      <label className="flex flex-col gap-1.5">
        <span className="fa-label">New password</span>
        <input
          className="fa-in"
          type="password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="At least 8 characters"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="fa-label">Confirm new password</span>
        <input
          className="fa-in"
          type="password"
          name="confirmPassword"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Re-enter your new password"
        />
      </label>
      <div>
        <SubmitButton />
      </div>
    </form>
  );
}
