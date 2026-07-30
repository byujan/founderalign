"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { requestPasswordReset, type AuthState } from "@/app/actions/auth-actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button className="fa-btn block sm:w-auto" type="submit" disabled={pending}>
      {pending ? "Sending…" : "Email me a reset link"}
    </button>
  );
}

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState<AuthState, FormData>(requestPasswordReset, {});

  if (state.sentTo) {
    return (
      <div className="fa-card border-l-[3px] border-l-a max-w-md">
        <h2 className="fa-display text-[21px] mb-2">Check your email</h2>
        <p className="text-ink-soft">
          If an account exists for <strong className="text-ink">{state.sentTo}</strong>, we sent a
          link to reset your password. Open it to choose a new one.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4 max-w-md">
      {state.error && <div className="fa-alert err">{state.error}</div>}
      <label className="flex flex-col gap-1.5">
        <span className="fa-label">Email address</span>
        <input
          className="fa-in"
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
        />
      </label>
      <div>
        <SubmitButton />
      </div>
    </form>
  );
}
