import { redirect } from "next/navigation";
import { currentUser } from "./auth";
import { prisma } from "./db";
import type { AlignmentSession, Participant, User } from "@/generated/prisma/client";

export const MIN_FOUNDERS = 2;
export const MAX_FOUNDERS = 5;

export type SessionWithParticipants = AlignmentSession & { participants: Participant[] };

/**
 * The single blind-unlock predicate. The report (any layer) may only be
 * read when the roster is complete AND every founder has submitted.
 */
export function sessionFullySubmitted(s: SessionWithParticipants): boolean {
  const rosterComplete = s.rosterLocked || s.participants.length >= s.expectedCount;
  return (
    rosterComplete &&
    s.participants.length >= MIN_FOUNDERS &&
    s.participants.every((p) => p.status === "SUBMITTED")
  );
}

/**
 * Loads the session and verifies the signed-in user is a participant.
 * Redirects to sign-in when unauthenticated; 404-style redirect otherwise.
 */
export async function requireParticipant(
  sessionId: string
): Promise<{ user: User; session: SessionWithParticipants; me: Participant }> {
  const user = await currentUser();
  if (!user) redirect(`/auth/signin?callbackUrl=${encodeURIComponent(`/s/${sessionId}`)}`);
  const session = await prisma.alignmentSession.findUnique({
    where: { id: sessionId },
    include: { participants: { orderBy: { createdAt: "asc" } } },
  });
  if (!session) redirect("/new");
  const me = session.participants.find((p) => p.userId === user.id);
  if (!me) redirect("/new");
  return { user, session, me };
}

export function inviteUrl(session: AlignmentSession): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${base}/join/${session.inviteCode}`;
}
