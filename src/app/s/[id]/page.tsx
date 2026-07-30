import Link from "next/link";
import type { Metadata } from "next";
import { lockRoster } from "@/app/actions/session-actions";
import { inviteUrl, requireParticipant, sessionFullySubmitted, MIN_FOUNDERS } from "@/lib/sessions";
import { CopyButton } from "@/components/copy-button";
import { SubmitButton } from "@/components/form-bits";
import { PageShell } from "@/components/shell";
import { founderColor } from "@/lib/founder-colors";

export const metadata: Metadata = { title: "Session" };

export default async function SessionDashboard({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { session, me } = await requireParticipant(id);
  const unlocked = sessionFullySubmitted(session);
  const rosterOpen = !session.rosterLocked && session.participants.length < session.expectedCount;
  const submittedCount = session.participants.filter((p) => p.status === "SUBMITTED").length;
  const emptySeats = Math.max(0, session.expectedCount - session.participants.length);

  return (
    <PageShell narrow>
      <p className="fa-mono text-ink-faint mb-3">Session</p>
      <h1 className="fa-display text-[30px] sm:text-[38px] mb-2">
        {session.title ?? session.participants.map((p) => p.displayName).join(" & ")}
      </h1>
      <p className="text-ink-soft mb-4">
        {session.participants.length} of {session.expectedCount} founders ·{" "}
        {unlocked
          ? "everyone has submitted — the report is unlocked."
          : `${submittedCount} submitted. The report unlocks once everyone has joined and submitted.`}
      </p>

      {/* submission progress */}
      <div className="flex items-center gap-3 mb-8 max-w-md">
        <div className="h-1.5 rounded-full bg-line flex-1 overflow-hidden">
          <div
            className="h-full rounded-full bg-a transition-all"
            style={{ width: `${(submittedCount / Math.max(1, session.expectedCount)) * 100}%` }}
          />
        </div>
        <span className="fa-mono text-ink-faint whitespace-nowrap">
          {submittedCount} of {session.expectedCount} submitted
        </span>
      </div>

      {/* Primary actions */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        {me.status !== "SUBMITTED" ? (
          <Link href={`/s/${session.id}/questionnaire`} className="fa-btn">
            Continue your answers
          </Link>
        ) : (
          <span className="fa-chip ok self-start sm:self-center">
            ✓ Your answers are submitted and locked
          </span>
        )}
        {unlocked && (
          <Link href={`/s/${session.id}/report`} className="fa-btn accent">
            View the report
          </Link>
        )}
      </div>

      {/* Founders */}
      <div className="fa-card mb-4">
        <h2 className="fa-label mb-4">Founders</h2>
        <ul className="flex flex-col divide-y divide-line-soft">
          {session.participants.map((p, i) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <span className="font-bold truncate flex items-center gap-2.5">
                <span
                  className="w-[9px] h-[9px] rounded-full flex-none"
                  style={{ background: founderColor(i) }}
                  aria-hidden
                />
                {p.displayName}
                {p.id === me.id && <span className="text-ink-faint font-normal"> (you)</span>}
                {p.role === "HOST" && <span className="fa-mono text-ink-faint ml-2">host</span>}
              </span>
              <span className={`fa-chip ${p.status === "SUBMITTED" ? "ok" : "warn"}`}>
                {p.status === "SUBMITTED" ? "submitted" : "in progress"}
              </span>
            </li>
          ))}
          {Array.from({ length: emptySeats }).map((_, i) => (
            <li key={`empty-${i}`} className="flex items-center justify-between gap-3 py-3 text-ink-faint">
              <span>Waiting for a founder to join…</span>
              <span className="fa-chip neutral">open seat</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Invite */}
      {rosterOpen && (
        <div className="fa-card">
          <h2 className="fa-label mb-2">Invite link</h2>
          <p className="text-ink-soft text-sm mb-3">
            Share this with your co-founder{session.expectedCount > 2 ? "s" : ""}. Anyone with the
            link can take one of the {emptySeats} remaining seat{emptySeats === 1 ? "" : "s"}.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <code className="fa-in text-[13px] font-mono flex-1 min-w-0 overflow-x-auto whitespace-nowrap">
              {inviteUrl(session)}
            </code>
            <CopyButton text={inviteUrl(session)} />
          </div>
          {me.role === "HOST" && session.participants.length >= MIN_FOUNDERS && (
            <form action={lockRoster} className="mt-5 pt-5 border-t border-line-soft">
              <input type="hidden" name="sessionId" value={session.id} />
              <SubmitButton className="fa-btn ghost small" pendingLabel="Locking…">
                Lock roster at {session.participants.length} founders
              </SubmitButton>
              <p className="text-ink-faint text-[13px] mt-2">
                Locking closes the invite link. The report can then unlock as soon as everyone
                submits, without waiting for the remaining seats.
              </p>
            </form>
          )}
        </div>
      )}
    </PageShell>
  );
}
