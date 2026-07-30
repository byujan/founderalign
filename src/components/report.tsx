import type { SpineRow } from "@/lib/compare";
import { AOR_AREAS, OPEN, PARTS, type StructuredQuestion } from "@/lib/questions";
import type { AorComparison, GroupAor } from "@/lib/compare";
import type { FounderData } from "@/lib/report-data";
import { founderColor } from "@/lib/founder-colors";

export function fmtVal(q: StructuredQuestion, v: number | string | undefined) {
  if (v === undefined || v === null || v === "") return "—";
  if (q.type === "slider") return `${v} ${q.unit}`;
  return v;
}

const NODE_COLORS: Record<string, string> = {
  aligned: "var(--color-ok)",
  discuss: "#c9930f", // brighter than --color-warn text
  risk: "var(--color-risk)",
  missing: "var(--color-line)",
};

export function VerdictChips({ counts }: { counts: { aligned: number; discuss: number; risk: number } }) {
  return (
    <div className="flex gap-2 flex-wrap my-3.5">
      <span className="fa-chip ok">{counts.aligned} aligned</span>
      <span className="fa-chip warn">{counts.discuss} worth discussing</span>
      <span className="fa-chip risk">{counts.risk} potential dealbreakers</span>
    </div>
  );
}

export function Legend() {
  return (
    <div className="flex gap-4 text-[13px] text-ink-soft my-2 flex-wrap">
      {(["aligned", "discuss", "risk"] as const).map((v) => (
        <span key={v} className="flex items-center gap-1.5">
          <i className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: NODE_COLORS[v] }} />
          {v === "aligned" ? "aligned" : v === "discuss" ? "worth discussing" : "potential dealbreaker"}
        </span>
      ))}
    </div>
  );
}

export function Spine({ rows, aName, bName }: { rows: SpineRow[]; aName: string; bName: string }) {
  return (
    <div className="fa-card">
      <div className="grid grid-cols-[1fr_34px_1fr] gap-x-2.5 pb-2 items-center border-b border-line">
        <span className="text-right font-bold text-a">{aName}</span>
        <span />
        <span className="font-bold text-b">{bName}</span>
      </div>
      {rows.map((r) => {
        const isRisk = r.verdict === "risk";
        return (
          <div
            key={r.q.key}
            className={`grid grid-cols-[1fr_34px_1fr] gap-x-2.5 py-[13px] border-b border-line items-center last:border-b-0 ${
              isRisk ? "bg-[#fbf0ee] -mx-[22px] sm:-mx-[26px] px-[22px] sm:px-[26px]" : ""
            }`}
          >
            <div className={`col-span-3 text-center fa-mono text-[11px] pb-1.5 ${isRisk ? "text-risk" : "text-ink-soft"}`}>
              {r.q.n}. {r.q.label}
            </div>
            <div className="text-right font-bold text-a">{fmtVal(r.q, r.av)}</div>
            <div
              className="w-3.5 h-3.5 rounded-full mx-auto border-[3px] border-card shadow-[0_0_0_1px_var(--color-line)]"
              style={{ background: NODE_COLORS[r.verdict] }}
              title={r.verdict}
            />
            <div className="font-bold text-b">{fmtVal(r.q, r.bv)}</div>
            {r.note && (
              <div className={`col-span-3 text-center text-[13px] pt-1 ${isRisk ? "text-risk" : "text-ink-soft"}`}>
                {r.note}
              </div>
            )}
            {r.verdict === "missing" && (
              <div className="col-span-3 text-center text-[13px] text-ink-soft pt-1">
                At least one of you skipped this one.
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const BADGES: Record<string, [string, string]> = {
  collide: ["bg-risk-soft text-risk", "collision"],
  gap: ["bg-warn-soft text-warn", "both weak"],
  comp: ["bg-ok-soft text-ok", "complement"],
};

export function AorBars({ a, b, cmp, aName, bName }: { a: FounderData; b: FounderData; cmp: AorComparison; aName: string; bName: string }) {
  return (
    <div className="fa-card mt-4">
      <div className="grid grid-cols-[1fr_136px_1fr] sm:grid-cols-[1fr_200px_1fr] gap-x-2.5 gap-y-2 items-center">
        <span className="text-right font-bold text-a text-sm">{aName}</span>
        <span />
        <span className="font-bold text-b text-sm">{bName}</span>
        {AOR_AREAS.map((area) => {
          const A = a.aor[area];
          const B = b.aor[area];
          const badge = cmp.collisions.includes(area)
            ? BADGES.collide
            : cmp.gaps.includes(area)
              ? BADGES.gap
              : cmp.complements.includes(area)
                ? BADGES.comp
                : null;
          return (
            <AorBarRow key={area} area={area} sa={A?.s} sb={B?.s} badge={badge} />
          );
        })}
      </div>
    </div>
  );
}

function AorBarRow({ area, sa, sb, badge }: { area: string; sa?: number; sb?: number; badge: [string, string] | null }) {
  return (
    <>
      <div className="h-[11px] rounded-full justify-self-end bg-a min-w-[3px]" style={{ width: `${(sa ?? 0) * 10}%` }} title={`${sa ?? "—"}/10`} />
      <div className="text-center text-[12px] sm:text-[13px] leading-tight">
        {area}
        {badge && (
          <span className={`fa-mono text-[9px] px-1.5 py-0.5 rounded ml-1 inline-block mt-0.5 ${badge[0]}`}>{badge[1]}</span>
        )}
      </div>
      <div className="h-[11px] rounded-full bg-b min-w-[3px]" style={{ width: `${(sb ?? 0) * 10}%` }} title={`${sb ?? "—"}/10`} />
    </>
  );
}

const HEAT = ["#f6ddd8", "#f2e6c4", "#eae6da", "#dbe8dd", "#cbe0d0"]; // 1-2, 3-4, 5-6, 7-8, 9-10

export function GroupHeatmap({ founders, group }: { founders: FounderData[]; group: GroupAor }) {
  return (
    <div className="fa-card mt-3 overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="text-left fa-mono text-[11px] text-ink-soft font-normal pb-2">Area</th>
            {founders.map((f, i) => (
              <th
                key={f.participant.id}
                className="fa-mono text-[11px] font-normal pb-2 px-2"
                style={{ color: founderColor(i) }}
              >
                {f.participant.displayName}
              </th>
            ))}
            <th />
          </tr>
        </thead>
        <tbody>
          {AOR_AREAS.map((area) => (
            <tr key={area} className="border-t border-line">
              <td className="py-1.5 pr-2">{area}</td>
              {founders.map((f) => {
                const r = f.aor[area];
                return (
                  <td key={f.participant.id} className="px-2 py-1.5 text-center">
                    {r ? (
                      <span
                        className="inline-block min-w-8 rounded px-1.5 py-0.5 font-mono text-[12px]"
                        style={{ background: HEAT[Math.min(4, Math.floor(((r.s ?? 1) - 1) / 2))] }}
                        title={`skill ${r.s}/10, passion ${r.p}/3`}
                      >
                        {r.s}
                      </span>
                    ) : (
                      <span className="text-ink-soft">—</span>
                    )}
                  </td>
                );
              })}
              <td className="py-1.5 pl-2 text-right">
                {group.groupCollisions.includes(area) && (
                  <span className="fa-mono text-[10px] px-[7px] py-0.5 rounded bg-risk-soft text-risk">collision</span>
                )}
                {group.groupGaps.includes(area) && (
                  <span className="fa-mono text-[10px] px-[7px] py-0.5 rounded bg-warn-soft text-warn">hiring gap</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Side-by-side written answers, grouped into collapsible parts. Sensitive
 * questions are excluded (they never reach report data), and questions
 * neither founder answered are skipped.
 */
export function WrittenAnswers({
  a,
  b,
  aName,
  bName,
}: {
  a: FounderData;
  b: FounderData;
  aName: string;
  bName: string;
}) {
  const groups = PARTS.map((part) => {
    const questions = OPEN.filter((q) => q.part === part.id);
    const answered = questions.filter(
      (q) => (a.open[q.n] ?? "").trim() || (b.open[q.n] ?? "").trim()
    ).length;
    return { part, questions, answered };
  });

  return (
    <div className="flex flex-col gap-3">
      {groups.map(({ part, questions, answered }) => (
        <details key={part.id} className="fa-card group">
          <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-bold [&::-webkit-details-marker]:hidden">
            <span>
              {part.roman} · {part.name}
            </span>
            <span className="flex items-center gap-2 text-ink-faint">
              <span className="fa-mono">
                {answered}/{questions.length}
              </span>
              <span className="transition-transform group-open:rotate-90">›</span>
            </span>
          </summary>
          <div className="mt-5 flex flex-col gap-6">
            {questions.map((q) => (
              <div key={q.n} className="border-t border-line-soft pt-5 first:border-t-0 first:pt-0">
                <p className="font-bold text-[15px] mb-4">
                  <span className="text-ink-faint">{q.n}.</span> {q.q}
                  {q.sensitive && <span className="fa-sens">sensitive</span>}
                </p>
                <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                  <WrittenAnswer color="text-a" name={aName} text={a.open[q.n]} />
                  <WrittenAnswer color="text-b" name={bName} text={b.open[q.n]} />
                </div>
              </div>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}

function WrittenAnswer({ color, name, text }: { color: string; name: string; text?: string }) {
  const trimmed = (text ?? "").trim();
  return (
    <div>
      <div className={`fa-mono mb-1.5 ${color}`}>{name}</div>
      {trimmed ? (
        <p className="text-[14px] leading-relaxed whitespace-pre-wrap">{trimmed}</p>
      ) : (
        <p className="text-[14px] italic text-ink-faint">Skipped this one.</p>
      )}
    </div>
  );
}

export type GuideItem = { category: string; verdict: "aligned" | "discuss" | "risk"; rationale: string; prompt: string };

export function GuideCards({ guide }: { guide: GuideItem[] }) {
  return (
    <div>
      {guide.map((g, i) => (
        <div
          key={i}
          className="border-l-4 pl-4 pr-4 py-3.5 bg-card rounded-r-xl mb-2.5 border-t border-r border-b border-line"
          style={{ borderLeftColor: NODE_COLORS[g.verdict] ?? NODE_COLORS.discuss }}
        >
          <h4 className="font-bold mb-1.5">{g.category}</h4>
          <p className="text-sm text-ink-soft mb-2">{g.rationale}</p>
          <div className="text-sm bg-paper rounded-lg px-3 py-2">
            <b className="fa-mono text-[10px] text-ink-soft block mb-0.5">Talk about</b>
            {g.prompt}
          </div>
        </div>
      ))}
    </div>
  );
}
