"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { validateAnswer } from "@/lib/answer-validate";
import { prisma } from "@/lib/db";
import { requireParticipant } from "@/lib/sessions";

export async function saveAnswer(sessionId: string, questionKey: string, raw: unknown) {
  const { me } = await requireParticipant(sessionId);
  if (me.status === "SUBMITTED") {
    return { ok: false as const, error: "Your answers are submitted and locked." };
  }
  let validated;
  try {
    validated = validateAnswer(questionKey, raw);
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Invalid answer." };
  }
  await prisma.answer.upsert({
    where: { participantId_questionKey: { participantId: me.id, questionKey } },
    update: { value: validated.value, sensitive: validated.sensitive },
    create: {
      participantId: me.id,
      questionKey,
      kind: validated.kind,
      value: validated.value,
      sensitive: validated.sensitive,
    },
  });
  return { ok: true as const };
}

export async function submitAnswers(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");
  const { me } = await requireParticipant(sessionId);
  if (me.status !== "SUBMITTED") {
    await prisma.participant.update({
      where: { id: me.id },
      data: { status: "SUBMITTED", submittedAt: new Date() },
    });
    revalidatePath(`/s/${sessionId}`);
  }
  redirect(`/s/${sessionId}`);
}
