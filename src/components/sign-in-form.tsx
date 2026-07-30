"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { sendMagicLink, type SignInState } from "@/app/actions/auth-actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button className="fa-btn block sm:w-auto" type="submit" disabled={pending}>
      {pending ? "Sending…" : "Email me a link"}
    </button>
  );
}

export function SignInForm({ next, linkError }: { next: string; linkError?: boolean }) {
  const [state, formAction] = useActionState<SignInState, FormData>(sendMagicLink, {});

  if (state.sentTo) {
    return (
      <div className="fa-card border-l-[3px] border-l-a">
        <h2 className="fa-display text-[21px] mb-2">Check your email</h2>
        <p className="text-ink-soft">
          We sent a sign-in link to <strong className="text-ink">{state.sentTo}</strong>. Open it
          on this device to continue. The link expires shortly, so use it soon.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4 max-w-md">
      <input type="hidden" name="next" value={next} />
      {linkError && (
        <div className="fa-alert err">
          That sign-in link didn&apos;t work — it may have expired. Request a new one below.
        </div>
      )}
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
      <p className="text-ink-faint text-[13px]">
        No passwords. We&apos;ll email you a one-time link that signs you in.
      </p>
    </form>
  );
}
