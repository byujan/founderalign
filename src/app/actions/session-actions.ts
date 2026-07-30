"use server";

import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { QUESTIONS_VERSION } from "@/lib/questions";
import { MAX_FOUNDERS, MIN_FOUNDERS, requireParticipant } from "@/lib/sessions";

export type FormState = { error?: string };

export async function createSession(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect(`/auth/signin?next=${encodeURIComponent("/new")}`);

  const displayName = String(formData.get("displayName") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim() || null;
  const expectedCount = Number(formData.get("expectedCount"));
  if (!displayName) return { error: "Add your first name so your co-founders know who's who." };
  if (!Number.isInteger(expectedCount) || expectedCount < MIN_FOUNDERS || expectedCount > MAX_FOUNDERS) {
    return { error: `Choose between ${MIN_FOUNDERS} and ${MAX_FOUNDERS} founders.` };
  }

  const session = await prisma.alignmentSession.create({
    data: {
      inviteCode: nanoid(21),
      title,
      createdById: user.id,
      expectedCount,
      questionsVersion: QUESTIONS_VERSION,
      participants: { create: { userId: user.id, displayName, role: "HOST" } },
    },
  });
  redirect(`/s/${session.id}`);
}

export async function joinSession(_prev: FormState, formData: FormData): Promise<FormState> {
  const inviteCode = String(formData.get("inviteCode") ?? "");
  const displayName = String(formData.get("displayName") ?? "").trim();
  const user = await currentUser();
  if (!user) redirect(`/auth/signin?next=${encodeURIComponent(`/join/${inviteCode}`)}`);
  if (!displayName) return { error: "Add your first name to join." };

  const session = await prisma.alignmentSession.findUnique({
    where: { inviteCode },
    include: { participants: true },
  });
  if (!session) return { error: "This invite link isn't valid." };

  const existing = session.participants.find((p) => p.userId === user.id);
  if (existing) redirect(`/s/${session.id}`);
  if (session.rosterLocked) return { error: "This session's roster has been locked by the host." };
  if (session.participants.length >= session.expectedCount) {
    return { error: "This session is already full." };
  }

  await prisma.participant.create({
    data: { sessionId: session.id, userId: user.id, displayName, role: "MEMBER" },
  });
  redirect(`/s/${session.id}`);
}

export async function lockRoster(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");
  const { session, me } = await requireParticipant(sessionId);
  if (me.role !== "HOST") throw new Error("Only the host can lock the roster.");
  if (session.participants.length < MIN_FOUNDERS) {
    throw new Error(`At least ${MIN_FOUNDERS} founders must join before locking.`);
  }
  await prisma.alignmentSession.update({
    where: { id: sessionId },
    data: { rosterLocked: true, expectedCount: session.participants.length },
  });
  revalidatePath(`/s/${sessionId}`);
}
