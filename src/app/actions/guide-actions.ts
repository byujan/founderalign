"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { FALLBACK_GUIDE, GUIDE_MODEL, generateGuideItems } from "@/lib/guide";
import { loadFounderData, pairIds } from "@/lib/report-data";
import { requireParticipant, sessionFullySubmitted } from "@/lib/sessions";

/**
 * Generates (or regenerates after a fallback) the discussion guide for one
 * pair. Paid sessions only. Cached: a DONE guide is never regenerated.
 */
export async function generatePairGuide(sessionId: string, aId: string, bId: string) {
  const { session } = await requireParticipant(sessionId);
  if (!sessionFullySubmitted(session)) return { ok: false as const, error: "Report not unlocked." };
  if (!session.paidAt) return { ok: false as const, error: "This session hasn't been unlocked yet." };

  const a = session.participants.find((p) => p.id === aId);
  const b = session.participants.find((p) => p.id === bId);
  if (!a || !b || a.id === b.id) return { ok: false as const, error: "Unknown founder pair." };
  const [pa, pb] = pairIds(a, b);

  const existing = await prisma.pairReport.findUnique({
    where: { sessionId_participantAId_participantBId: { sessionId, participantAId: pa, participantBId: pb } },
  });
  if (existing?.status === "DONE") return { ok: true as const };
  if (existing?.status === "GENERATING") return { ok: true as const };

  const report =
    existing ??
    (await prisma.pairReport.create({
      data: { sessionId, participantAId: pa, participantBId: pb },
    }));
  await prisma.pairReport.update({ where: { id: report.id }, data: { status: "GENERATING" } });

  // loadFounderData excludes sensitive rows at the query level, and
  // buildGuidePairs (inside generateGuideItems) filters sensitive
  // questions again — sensitive text cannot reach the API payload.
  const [fa, fb] = await loadFounderData([a, b]);
  try {
    const items = await generateGuideItems(
      fa.participant.displayName,
      fa.open,
      fb.participant.displayName,
      fb.open
    );
    await prisma.pairReport.update({
      where: { id: report.id },
      data: { guide: items, model: GUIDE_MODEL, status: "DONE", generatedAt: new Date() },
    });
  } catch (e) {
    console.error("Guide generation failed:", e);
    await prisma.pairReport.update({
      where: { id: report.id },
      data: { guide: FALLBACK_GUIDE, model: null, status: "FALLBACK", generatedAt: new Date() },
    });
  }
  revalidatePath(`/s/${sessionId}/report`);
  return { ok: true as const };
}
