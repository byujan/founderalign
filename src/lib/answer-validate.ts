/**
 * Server-side validation of a single answer write. Maps a questionKey to
 * its definition, validates the value, and returns the normalized row.
 */
import {
  AOR_AREAS,
  OPEN,
  PASSION,
  STRUCTURED,
  type AorArea,
} from "./questions";

export type ValidatedAnswer = {
  questionKey: string;
  kind: "STRUCTURED" | "OPEN" | "AOR";
  value: number | string | { s: number; p: number };
  sensitive: boolean;
};

const MAX_OPEN_LENGTH = 5000;

export function validateAnswer(questionKey: string, raw: unknown): ValidatedAnswer {
  const [prefix, rest] = splitKey(questionKey);

  if (prefix === "s") {
    const q = STRUCTURED.find((s) => s.key === rest);
    if (!q) throw new Error(`Unknown structured question: ${rest}`);
    if (q.type === "slider") {
      const v = Number(raw);
      if (!Number.isFinite(v) || v < q.min || v > q.max) throw new Error(`Value out of range for ${rest}`);
      return { questionKey, kind: "STRUCTURED", value: v, sensitive: false };
    }
    if (typeof raw !== "string" || !q.options.includes(raw)) throw new Error(`Invalid option for ${rest}`);
    return { questionKey, kind: "STRUCTURED", value: raw, sensitive: false };
  }

  if (prefix === "o") {
    const n = Number(rest);
    const q = OPEN.find((o) => o.n === n);
    if (!q) throw new Error(`Unknown open question: ${rest}`);
    if (typeof raw !== "string") throw new Error("Open answers must be text");
    return {
      questionKey,
      kind: "OPEN",
      value: raw.slice(0, MAX_OPEN_LENGTH),
      sensitive: !!q.sensitive,
    };
  }

  if (prefix === "aor") {
    if (!AOR_AREAS.includes(rest as AorArea)) throw new Error(`Unknown AoR area: ${rest}`);
    const v = raw as { s?: unknown; p?: unknown };
    const s = Number(v?.s);
    const p = Number(v?.p);
    if (!Number.isInteger(s) || s < 1 || s > 10) throw new Error("AoR skill must be 1–10");
    if (!Number.isInteger(p) || p < 0 || p >= PASSION.length) throw new Error("AoR passion out of range");
    return { questionKey, kind: "AOR", value: { s, p }, sensitive: false };
  }

  throw new Error(`Unknown question key: ${questionKey}`);
}

function splitKey(key: string): [string, string] {
  const i = key.indexOf(":");
  if (i === -1) throw new Error(`Malformed question key: ${key}`);
  return [key.slice(0, i), key.slice(i + 1)];
}
