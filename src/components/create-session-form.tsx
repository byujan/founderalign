"use client";

import { useActionState } from "react";
import { createSession, type FormState } from "@/app/actions/session-actions";
import { SubmitButton } from "./form-bits";

export function CreateSessionForm({ min, max }: { min: number; max: number }) {
  const [state, action] = useActionState<FormState, FormData>(createSession, {});
  return (
    <form action={action} className="fa-card max-w-md flex flex-col gap-4">
      {state.error && <div className="fa-alert err">{state.error}</div>}
      <label className="flex flex-col gap-1.5">
        <span className="fa-label">Your first name</span>
        <input className="fa-in" name="displayName" required maxLength={40} placeholder="e.g. Priya" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="fa-label">Session title (optional)</span>
        <input className="fa-in" name="title" maxLength={80} placeholder="e.g. Priya & Sam explore co-founding" />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="fa-label">How many founders in total?</span>
        <select className="fa-in" name="expectedCount" defaultValue="2">
          {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
            <option key={n} value={n}>
              {n} founders
            </option>
          ))}
        </select>
      </label>
      <SubmitButton pendingLabel="Creating…">Create session</SubmitButton>
    </form>
  );
}
