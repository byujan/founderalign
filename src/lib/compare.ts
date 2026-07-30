/**
 * Deterministic comparison engines, ported from the prototype with the
 * same thresholds. Pure functions — no AI, no I/O.
 */
import {
  AOR_AREAS,
  STRUCTURED,
  type AorAnswers,
  type AorArea,
  type StructuredAnswers,
  type StructuredQuestion,
} from "./questions";

export type Verdict = "aligned" | "discuss" | "risk" | "missing";

export type SpineRow = {
  q: StructuredQuestion;
  av: number | string | undefined;
  bv: number | string | undefined;
  verdict: Verdict;
  note: string;
};

export function compareStructured(a: StructuredAnswers, b: StructuredAnswers): SpineRow[] {
  const rows: SpineRow[] = [];
  for (const q of STRUCTURED) {
    const av = a[q.key];
    const bv = b[q.key];
    if (isMissing(av) || isMissing(bv)) {
      rows.push({ q, av, bv, verdict: "missing", note: "" });
      continue;
    }
    let verdict: Verdict = "aligned";
    let note = "";
    if (q.type === "slider") {
      const diff = Math.abs((av as number) - (bv as number));
      if (q.key === "hours") {
        if (diff >= 25) { verdict = "risk"; note = `${diff} hrs/week apart — very different lives.`; }
        else if (diff >= 12) { verdict = "discuss"; note = `${diff} hrs/week apart.`; }
      } else if (q.key === "salary") {
        if (diff >= 6) { verdict = "discuss"; note = `$${diff}k/mo apart — affects how long the same raise lasts.`; }
      }
    } else if (q.ordered) {
      const d = Math.abs(q.options.indexOf(av as string) - q.options.indexOf(bv as string));
      if (d >= 2) { verdict = "risk"; note = "Fundamentally different expectations."; }
      else if (d === 1) { verdict = "discuss"; note = "Adjacent but not identical — worth a conversation."; }
    } else if (av !== bv) {
      verdict = "discuss";
      note = "Different answers on a governance question.";
    }
    rows.push({ q, av, bv, verdict, note });
  }
  return rows;
}

function isMissing(v: number | string | undefined): boolean {
  return v === undefined || v === null || v === "";
}

export function spineCounts(rows: SpineRow[]) {
  const c = { aligned: 0, discuss: 0, risk: 0, missing: 0 };
  for (const r of rows) c[r.verdict]++;
  return c;
}

/* ---------- pairwise AoR ---------- */
export type AorComparison = {
  collisions: AorArea[]; // both high skill + high passion — resolve ownership
  gaps: AorArea[]; // both weak — hiring priority
  complements: AorArea[]; // big skill gap — healthy split
};

export function compareAoR(a: AorAnswers, b: AorAnswers): AorComparison {
  const collisions: AorArea[] = [];
  const gaps: AorArea[] = [];
  const complements: AorArea[] = [];
  for (const area of AOR_AREAS) {
    const A = a[area];
    const B = b[area];
    if (!A || !B) continue;
    if (A.s >= 8 && B.s >= 8 && A.p >= 2 && B.p >= 2) collisions.push(area);
    else if (A.s <= 4 && B.s <= 4) gaps.push(area);
    else if (Math.abs(A.s - B.s) >= 4) complements.push(area);
  }
  return { collisions, gaps, complements };
}

/* ---------- group AoR (sessions with 3+ founders) ---------- */
export type GroupAor = {
  /** areas where every founder rated skill <= 4 — hiring priorities */
  groupGaps: AorArea[];
  /** areas where >= 2 founders have skill >= 8 and passion >= 2 — ownership collisions */
  groupCollisions: AorArea[];
};

export function compareGroupAoR(all: AorAnswers[]): GroupAor {
  const groupGaps: AorArea[] = [];
  const groupCollisions: AorArea[] = [];
  for (const area of AOR_AREAS) {
    const ratings = all.map((a) => a[area]).filter((r): r is NonNullable<typeof r> => !!r);
    if (ratings.length !== all.length || all.length === 0) continue;
    if (ratings.every((r) => r.s <= 4)) groupGaps.push(area);
    if (ratings.filter((r) => r.s >= 8 && r.p >= 2).length >= 2) groupCollisions.push(area);
  }
  return { groupGaps, groupCollisions };
}
