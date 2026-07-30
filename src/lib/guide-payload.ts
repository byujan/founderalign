/**
 * Builds the payload of open-ended answers sent to the AI discussion-guide
 * call for one pair. Includes every open question both founders answered —
 * sensitive topics included, since co-founders share those too.
 */
import { OPEN, type OpenAnswers } from "./questions";

export type GuidePair = { n: number; q: string; a: string; b: string };

export function buildGuidePairs(aOpen: OpenAnswers, bOpen: OpenAnswers): GuidePair[] {
  return OPEN.filter((o) => nonEmpty(aOpen[o.n]) && nonEmpty(bOpen[o.n])).map((o) => ({
    n: o.n,
    q: o.q,
    a: aOpen[o.n]!.trim(),
    b: bOpen[o.n]!.trim(),
  }));
}

function nonEmpty(v: string | undefined): v is string {
  return typeof v === "string" && v.trim().length > 0;
}
