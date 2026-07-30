/**
 * Server-side report data assembly. Everything here runs AFTER the
 * blind-unlock predicate has been checked by the caller. All answers
 * (including sensitive ones) are loaded — co-founders share those too.
 */
import { prisma } from "./db";
import type { Participant } from "@/generated/prisma/client";
import type { AorAnswers, AorArea, AorRating, OpenAnswers, StructuredAnswers } from "./questions";

export type FounderData = {
  participant: Participant;
  structured: StructuredAnswers;
  open: OpenAnswers;
  aor: AorAnswers;
};

export async function loadFounderData(participants: Participant[]): Promise<FounderData[]> {
  const rows = await prisma.answer.findMany({
    where: { participantId: { in: participants.map((p) => p.id) } },
  });
  return participants.map((participant) => {
    const structured: StructuredAnswers = {};
    const open: OpenAnswers = {};
    const aor: AorAnswers = {};
    for (const r of rows) {
      if (r.participantId !== participant.id) continue;
      const i = r.questionKey.indexOf(":");
      const prefix = r.questionKey.slice(0, i);
      const rest = r.questionKey.slice(i + 1);
      if (prefix === "s") structured[rest] = r.value as number | string;
      else if (prefix === "o") open[Number(rest)] = r.value as string;
      else if (prefix === "aor") aor[rest as AorArea] = r.value as AorRating;
    }
    return { participant, structured, open, aor };
  });
}

/** All unordered pairs, stable order, each as [indexA, indexB] into the founder list. */
export function allPairs(n: number): [number, number][] {
  const pairs: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
  return pairs;
}

/** Canonical PairReport key: participant ids sorted ascending. */
export function pairIds(a: Participant, b: Participant): [string, string] {
  return a.id < b.id ? [a.id, b.id] : [b.id, a.id];
}
