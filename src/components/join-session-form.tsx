"use client";

import { useActionState } from "react";
import { joinSession, type FormState } from "@/app/actions/session-actions";
import { SubmitButton } from "./form-bits";

export function JoinSessionForm({ inviteCode }: { inviteCode: string }) {
  const [state, action] = useActionState<FormState, FormData>(joinSession, {});
  return (
    <form action={action} className="fa-card max-w-md flex flex-col gap-4">
      <input type="hidden" name="inviteCode" value={inviteCode} />
      {state.error && <div className="fa-alert err">{state.error}</div>}
      <label className="flex flex-col gap-1.5">
        <span className="fa-label">Your first name</span>
        <input className="fa-in" name="displayName" required maxLength={40} placeholder="e.g. Sam" />
      </label>
      <SubmitButton pendingLabel="Joining…">Join and start answering</SubmitButton>
    </form>
  );
}
