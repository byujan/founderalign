import { describe, expect, it } from "vitest";
import {
  compareAoR,
  compareGroupAoR,
  compareStructured,
  spineCounts,
} from "../compare";
import { buildGuidePairs } from "../guide-payload";
import {
  AOR_AREAS,
  OPEN,
  SENSITIVE_OPEN_NS,
  STRUCTURED,
  type AorAnswers,
  type StructuredAnswers,
} from "../questions";

/** fully-aligned baseline: identical answers for every structured question */
function identicalAnswers(): StructuredAnswers {
  const a: StructuredAnswers = {};
  for (const q of STRUCTURED) {
    a[q.key] = q.type === "slider" ? q.min : q.options[0];
  }
  return a;
}

function row(rows: ReturnType<typeof compareStructured>, key: string) {
  const r = rows.find((r) => r.q.key === key);
  if (!r) throw new Error(`no row ${key}`);
  return r;
}

describe("compareStructured", () => {
  it("marks identical answers aligned", () => {
    const a = identicalAnswers();
    const rows = compareStructured(a, { ...a });
    expect(rows).toHaveLength(STRUCTURED.length);
    expect(rows.every((r) => r.verdict === "aligned")).toBe(true);
  });

  it("hours: <12 apart aligned, >=12 discuss, >=25 risk", () => {
    const a = identicalAnswers();
    const b = identicalAnswers();
    a.hours = 60;
    b.hours = 71;
    expect(row(compareStructured(a, b), "hours").verdict).toBe("aligned");
    b.hours = 72;
    expect(row(compareStructured(a, b), "hours").verdict).toBe("discuss");
    b.hours = 85;
    expect(row(compareStructured(a, b), "hours").verdict).toBe("risk");
  });

  it("salary: >=6 apart is discuss, never risk", () => {
    const a = identicalAnswers();
    const b = identicalAnswers();
    a.salary = 2;
    b.salary = 7;
    expect(row(compareStructured(a, b), "salary").verdict).toBe("aligned");
    b.salary = 8;
    expect(row(compareStructured(a, b), "salary").verdict).toBe("discuss");
    b.salary = 20;
    expect(row(compareStructured(a, b), "salary").verdict).toBe("discuss");
  });

  it("ordered selects: adjacent discuss, 2+ apart risk", () => {
    const a = identicalAnswers();
    const b = identicalAnswers();
    a.funding = "Bootstrap";
    b.funding = "Seed only";
    expect(row(compareStructured(a, b), "funding").verdict).toBe("discuss");
    b.funding = "Standard venture path";
    expect(row(compareStructured(a, b), "funding").verdict).toBe("risk");
    b.funding = "Go big — mega rounds";
    expect(row(compareStructured(a, b), "funding").verdict).toBe("risk");
  });

  it("unordered select (fire): any difference is discuss, not risk", () => {
    const a = identicalAnswers();
    const b = identicalAnswers();
    a.fire = "Yes — board can";
    b.fire = "No one can";
    expect(row(compareStructured(a, b), "fire").verdict).toBe("discuss");
  });

  it("missing on either side yields missing verdict", () => {
    const a = identicalAnswers();
    const b = identicalAnswers();
    delete a.hours;
    b.funding = "";
    const rows = compareStructured(a, b);
    expect(row(rows, "hours").verdict).toBe("missing");
    expect(row(rows, "funding").verdict).toBe("missing");
  });

  it("spineCounts tallies verdicts", () => {
    const a = identicalAnswers();
    const b = identicalAnswers();
    b.funding = "Go big — mega rounds"; // risk vs Bootstrap
    delete b.hours;
    const c = spineCounts(compareStructured(a, b));
    expect(c.risk).toBe(1);
    expect(c.missing).toBe(1);
    expect(c.aligned).toBe(STRUCTURED.length - 2);
  });
});

function flatAoR(s: number, p: number): AorAnswers {
  return Object.fromEntries(AOR_AREAS.map((a) => [a, { s, p }]));
}

describe("compareAoR", () => {
  it("collision: both s>=8 and p>=2", () => {
    const a = flatAoR(5, 1);
    const b = flatAoR(5, 1);
    a.Sales = { s: 8, p: 2 };
    b.Sales = { s: 9, p: 3 };
    expect(compareAoR(a, b).collisions).toEqual(["Sales"]);
  });

  it("no collision when one passion is low", () => {
    const a = flatAoR(5, 1);
    const b = flatAoR(5, 1);
    a.Sales = { s: 8, p: 1 };
    b.Sales = { s: 9, p: 3 };
    expect(compareAoR(a, b).collisions).toEqual([]);
  });

  it("gap: both s<=4; complement: |ds|>=4", () => {
    const a = flatAoR(6, 1);
    const b = flatAoR(6, 1);
    a.Legal = { s: 3, p: 0 };
    b.Legal = { s: 4, p: 0 };
    a.Engineering = { s: 9, p: 3 };
    b.Engineering = { s: 3, p: 0 };
    const cmp = compareAoR(a, b);
    expect(cmp.gaps).toEqual(["Legal"]);
    // Engineering: b.s=3 but a.s=9, so not a gap — a complement
    expect(cmp.complements).toEqual(["Engineering"]);
  });

  it("skips areas missing on either side", () => {
    const a = flatAoR(9, 3);
    const b: AorAnswers = {};
    const cmp = compareAoR(a, b);
    expect(cmp.collisions).toEqual([]);
    expect(cmp.gaps).toEqual([]);
    expect(cmp.complements).toEqual([]);
  });
});

describe("compareGroupAoR", () => {
  it("group gap when every founder is weak; collision when >=2 strong+passionate", () => {
    const a = flatAoR(5, 1);
    const b = flatAoR(5, 1);
    const c = flatAoR(5, 1);
    for (const x of [a, b, c]) x.Legal = { s: 3, p: 0 };
    a.Fundraising = { s: 9, p: 3 };
    b.Fundraising = { s: 8, p: 2 };
    const g = compareGroupAoR([a, b, c]);
    expect(g.groupGaps).toEqual(["Legal"]);
    expect(g.groupCollisions).toEqual(["Fundraising"]);
  });

  it("no group gap if one founder is strong there", () => {
    const a = flatAoR(3, 0);
    const b = flatAoR(3, 0);
    b.Legal = { s: 8, p: 2 };
    expect(compareGroupAoR([a, b]).groupGaps).not.toContain("Legal");
  });
});

describe("buildGuidePairs", () => {
  it("includes every mutually-answered question, sensitive ones too", () => {
    const all: Record<number, string> = {};
    for (const o of OPEN) all[o.n] = `answer to ${o.n}`;
    const pairs = buildGuidePairs(all, { ...all });
    expect(SENSITIVE_OPEN_NS.size).toBeGreaterThan(0);
    // sensitive questions are no longer excluded
    for (const n of SENSITIVE_OPEN_NS) expect(pairs.some((p) => p.n === n)).toBe(true);
    expect(pairs).toHaveLength(OPEN.length);
  });

  it("drops questions either side left blank or whitespace", () => {
    const a: Record<number, string> = { 1: "mine", 2: "also mine" };
    const b: Record<number, string> = { 1: "theirs", 2: "   " };
    const pairs = buildGuidePairs(a, b);
    expect(pairs.map((p) => p.n)).toEqual([1]);
    expect(pairs[0]).toMatchObject({ a: "mine", b: "theirs" });
  });
});
