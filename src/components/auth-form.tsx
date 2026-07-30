"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { authenticate, type AuthState } from "@/app/actions/auth-actions";

type Mode = "signin" | "signup" | "magic";

const TABS: { id: Mode; label: string }[] = [
  { id: "signin", label: "Sign in" },
  { id: "signup", label: "Create account" },
  { id: "magic", label: "Email link" },
];

function SubmitButton({ mode }: { mode: Mode }) {
  const { pending } = useFormStatus();
  const label = mode === "signup" ? "Create account" : mode === "magic" ? "Email me a link" : "Sign in";
  return (
    <button className="fa-btn block sm:w-auto" type="submit" disabled={pending}>
      {pending ? "Working…" : label}
    </button>
  );
}

export function AuthForm({ next, linkError }: { next: string; linkError?: boolean }) {
  const [state, formAction] = useActionState<AuthState, FormData>(authenticate, {});
  const [mode, setMode] = useState<Mode>("signin");

  if (state.sentTo) {
    return (
      <div className="fa-card border-l-[3px] border-l-a max-w-md">
        <h2 className="fa-display text-[21px] mb-2">Check your email</h2>
        <p className="text-ink-soft">
          We sent a sign-in link to <strong className="text-ink">{state.sentTo}</strong>. Open it
          on this device to continue.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md">
      <div className="inline-flex gap-1 mb-5 p-1 rounded-full bg-paper-2 border border-line">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMode(t.id)}
            className={`px-3.5 py-1.5 rounded-full text-[13px] font-bold transition-colors ${
              mode === t.id ? "bg-ink text-white" : "text-ink-soft hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="mode" value={mode} />

        {linkError && (
          <div className="fa-alert err">
            That sign-in link didn&apos;t work — it may have expired. Try a password or request a
            new link.
          </div>
        )}
        {state.error && <div className="fa-alert err">{state.error}</div>}
        {state.info && <div className="fa-alert info">{state.info}</div>}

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

        {mode !== "magic" && (
          <label className="flex flex-col gap-1.5">
            <span className="fa-label">Password</span>
            <input
              className="fa-in"
              type="password"
              name="password"
              required
              minLength={mode === "signup" ? 8 : undefined}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
            />
          </label>
        )}

        {mode === "signup" && (
          <label className="flex flex-col gap-1.5">
            <span className="fa-label">Confirm password</span>
            <input
              className="fa-in"
              type="password"
              name="confirmPassword"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Re-enter your password"
            />
          </label>
        )}

        <div>
          <SubmitButton mode={mode} />
        </div>

        <p className="text-ink-faint text-[13px]">
          {mode === "magic"
            ? "We'll email you a one-time sign-in link — no password needed."
            : mode === "signup"
              ? "Create an account with a password. No email round-trip if confirmation is off."
              : "Sign in with the password you set. No email involved."}
        </p>

        {mode === "signin" && (
          <p className="text-[13px]">
            <Link href="/auth/forgot" className="text-a underline">
              Forgot your password?
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
