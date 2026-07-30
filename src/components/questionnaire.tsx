"use client";

import { useMemo, useRef, useState } from "react";
import { saveAnswer, submitAnswers } from "@/app/actions/answer-actions";
import {
  AOR_AREAS,
  OPEN,
  PARTS,
  PASSION,
  STRUCTURED,
  aorKey,
  openKey,
  structuredKey,
  structuredForPart,
  openForPart,
  type AorArea,
  type AorRating,
  type StructuredQuestion,
  type OpenQuestion,
} from "@/lib/questions";

/** One renderable questionnaire item, tagged by kind and ordered by n. */
type PartItem =
  | { n: number; kind: "aor" }
  | { n: number; kind: "structured"; q: StructuredQuestion }
  | { n: number; kind: "open"; q: OpenQuestion };

/** All items in a part, interleaved and sorted by question number. */
function itemsForPart(partId: number): PartItem[] {
  const items: PartItem[] = [
    ...(partId === 1 ? [{ n: 13, kind: "aor" as const }] : []),
    ...structuredForPart(partId).map((q) => ({ n: q.n, kind: "structured" as const, q })),
    ...openForPart(partId).map((q) => ({ n: q.n, kind: "open" as const, q })),
  ];
  return items.sort((a, b) => a.n - b.n);
}

type Props = {
  sessionId: string;
  displayName: string;
  othersLabel: string;
  initial: {
    structured: Record<string, number | string>;
    open: Record<number, string>;
    aor: Partial<Record<AorArea, AorRating>>;
  };
};

type SaveStatus = "idle" | "saving" | "saved" | "error";

export function Questionnaire({ sessionId, displayName, othersLabel, initial }: Props) {
  const [part, setPart] = useState(0);
  const [structured, setStructured] = useState(initial.structured);
  const [open, setOpen] = useState(initial.open);
  const [aor, setAor] = useState(initial.aor);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const queueSave = (key: string, value: unknown, delay = 600) => {
    setStatus("saving");
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(async () => {
      try {
        const res = await saveAnswer(sessionId, key, value);
        setStatus(res.ok ? "saved" : "error");
      } catch {
        setStatus("error");
      }
    }, delay);
  };

  const totals = useMemo(() => {
    const structuredDone = STRUCTURED.filter((q) => structured[q.key] !== undefined && structured[q.key] !== "").length;
    const openDone = OPEN.filter((q) => (open[q.n] ?? "").trim().length > 0).length;
    const aorDone = AOR_AREAS.filter((a) => aor[a]).length;
    return {
      done: structuredDone + openDone + aorDone,
      total: STRUCTURED.length + OPEN.length + AOR_AREAS.length,
    };
  }, [structured, open, aor]);

  const goTo = (p: number) => {
    setPart(p);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const info = PARTS[part];
  const isLast = part === PARTS.length - 1;

  const saveText =
    status === "saving"
      ? "Saving…"
      : status === "error"
        ? "Save failed — retry by editing"
        : status === "saved"
          ? "All changes saved"
          : `${totals.done}/${totals.total} answered`;

  return (
    <div className="pb-28 fa-hide-footer">
      {/* progress steps — each labeled with its section title */}
      <nav className="flex gap-2 mb-8 overflow-x-auto pb-1 -mx-1 px-1" aria-label="Sections">
        {PARTS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => goTo(i)}
            aria-current={i === part ? "step" : undefined}
            className="flex-1 min-w-[92px] flex flex-col gap-1.5 text-left cursor-pointer border-none bg-transparent group"
          >
            {/* fixed-height, bottom-aligned so every bar lines up regardless
                of whether the title wraps to one or two lines */}
            <span className="flex items-end h-[30px]">
              <span
                className={`text-[11px] leading-[1.25] line-clamp-2 transition-colors ${
                  i === part ? "text-ink font-semibold" : "text-ink-faint group-hover:text-ink-soft"
                }`}
              >
                {p.name}
              </span>
            </span>
            <span
              className="block h-1.5 rounded-full transition-colors"
              style={{
                background: i < part ? "var(--color-a)" : i === part ? "var(--color-ink)" : "var(--color-line)",
              }}
            />
          </button>
        ))}
      </nav>

      <div className="flex items-baseline justify-between gap-3 flex-wrap mb-1">
        <div className="fa-mono text-a">
          {info.roman} · {displayName}&apos;s answers
        </div>
        <span
          className={`fa-mono ${status === "error" ? "text-risk" : "text-ink-faint"}`}
          aria-live="polite"
        >
          {saveText}
        </span>
      </div>
      <h1 className="fa-display text-3xl sm:text-4xl mb-3">{info.name}</h1>
      <p className="text-ink-soft text-sm mb-6">
        Answer on your own — {othersLabel} can&apos;t see any of this until everyone submits.
      </p>

      {itemsForPart(info.id).map((item) => {
        if (item.kind === "aor") {
          return (
            <div className="fa-card mb-4" key="aor">
              <p className="font-bold mb-1">
                <span className="text-ink-faint">13.</span> Areas of Responsibility
              </p>
              <p className="text-ink-soft text-sm mb-4">Rate your skill (1–10) and passion in each.</p>
              <div className="grid grid-cols-[minmax(0,1fr)_88px_96px] sm:grid-cols-[minmax(0,1fr)_140px_120px] gap-x-2 sm:gap-x-4 gap-y-3 items-center">
                <span className="fa-label">Area</span>
                <span className="fa-label">Skill</span>
                <span className="fa-label">Passion</span>
                {AOR_AREAS.map((area) => (
                  <AorRow
                    key={area}
                    area={area}
                    val={aor[area]}
                    onChange={(v) => {
                      setAor((x) => ({ ...x, [area]: v }));
                      queueSave(aorKey(area), v, 400);
                    }}
                  />
                ))}
              </div>
            </div>
          );
        }

        if (item.kind === "structured") {
          const q = item.q;
          return (
            <div className="fa-card mb-4" key={q.key}>
              <p className="font-bold mb-3">
                <span className="text-ink-faint">{q.n}.</span> {q.label}
              </p>
              {q.type === "slider" ? (
                <SliderInput
                  label={q.label}
                  min={q.min}
                  max={q.max}
                  step={q.step}
                  unit={q.unit}
                  value={structured[q.key] as number | undefined}
                  onChange={(v) => {
                    setStructured((s) => ({ ...s, [q.key]: v }));
                    queueSave(structuredKey(q.key), v, 400);
                  }}
                />
              ) : (
                <select
                  className="fa-in"
                  value={(structured[q.key] as string) ?? ""}
                  aria-label={q.label}
                  onChange={(e) => {
                    setStructured((s) => ({ ...s, [q.key]: e.target.value }));
                    queueSave(structuredKey(q.key), e.target.value, 200);
                  }}
                >
                  <option value="" disabled>
                    Choose…
                  </option>
                  {q.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              )}
            </div>
          );
        }

        const q = item.q;
        return (
          <div
            className={`fa-card mb-4 ${q.sensitive ? "border-l-[3px] border-l-warn" : ""}`}
            key={q.n}
          >
            <p className="font-bold mb-3">
              <span className="text-ink-faint">{q.n}.</span> {q.q}
              {q.sensitive && <span className="fa-sens">sensitive</span>}
            </p>
            {q.sensitive && (
              <p className="text-ink-soft text-[13px] mb-3">
                This is a sensitive but pivotal one. Like your other answers, it&apos;s shared in the
                report once everyone submits, so you can talk it through together — answer as openly
                as you&apos;re comfortable.
              </p>
            )}
            <textarea
              className="fa-in"
              placeholder={
                q.sensitive
                  ? "Answer as openly as you're comfortable"
                  : "A few honest sentences beats a polished paragraph"
              }
              value={open[q.n] ?? ""}
              onChange={(e) => {
                setOpen((o) => ({ ...o, [q.n]: e.target.value }));
                queueSave(openKey(q.n), e.target.value, 800);
              }}
            />
          </div>
        );
      })}

      {/* sticky action bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-paper/90 backdrop-blur-md">
        <div className="fa-container fa-narrow flex items-center justify-between gap-3 py-3">
          <button
            className="fa-btn ghost small"
            disabled={part === 0}
            onClick={() => goTo(part - 1)}
          >
            Back
          </button>
          <span className="fa-mono text-ink-faint hidden sm:inline">
            Part {part + 1} of {PARTS.length}
          </span>
          {!isLast ? (
            <button className="fa-btn small" onClick={() => goTo(part + 1)}>
              Next part
            </button>
          ) : !confirming ? (
            <button className="fa-btn small" onClick={() => setConfirming(true)}>
              Review &amp; submit
            </button>
          ) : (
            <form
              action={async (fd) => {
                setSubmitting(true);
                await submitAnswers(fd);
              }}
              className="flex items-center gap-2"
            >
              <input type="hidden" name="sessionId" value={sessionId} />
              <button
                type="button"
                className="fa-btn ghost small"
                onClick={() => setConfirming(false)}
                disabled={submitting}
              >
                Keep editing
              </button>
              <button className="fa-btn small danger" type="submit" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit for good"}
              </button>
            </form>
          )}
        </div>
        {confirming && (
          <div className="fa-container fa-narrow pb-3 -mt-1">
            <p className="text-ink-soft text-[13px]">
              {totals.done < totals.total
                ? `You've answered ${totals.done} of ${totals.total}. Unanswered questions show as skipped.`
                : "All questions answered."}{" "}
              Submitting locks your answers and can&apos;t be undone.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function SliderInput({
  label,
  min,
  max,
  step,
  unit,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  value: number | undefined;
  onChange: (v: number) => void;
}) {
  const answered = value !== undefined;
  const mid = Math.round((min + max) / 2 / step) * step;
  return (
    <div className="flex items-center gap-4">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value ?? mid}
        aria-label={label}
        onChange={(e) => onChange(+e.target.value)}
        className="flex-1 min-w-0"
        style={{ accentColor: answered ? "var(--color-a)" : "var(--color-ink-faint)" }}
      />
      <span
        className="fa-mono text-sm min-w-[104px] text-right"
        style={{ color: answered ? "var(--color-ink)" : "var(--color-ink-faint)" }}
      >
        {answered ? `${value} ${unit}` : "slide to answer"}
      </span>
    </div>
  );
}

function AorRow({
  area,
  val,
  onChange,
}: {
  area: AorArea;
  val: AorRating | undefined;
  onChange: (v: AorRating) => void;
}) {
  const answered = !!val;
  return (
    <>
      <span className="text-sm min-w-0 truncate">{area}</span>
      <div className="flex items-center gap-2 min-w-0">
        <input
          type="range"
          min={1}
          max={10}
          value={val?.s ?? 5}
          aria-label={`${area} skill`}
          onChange={(e) => onChange({ s: +e.target.value, p: val?.p ?? 1 })}
          className="w-full min-w-0"
          style={{ accentColor: answered ? "var(--color-a)" : "var(--color-ink-faint)" }}
        />
        <span className="fa-mono text-sm w-4 text-right">{answered ? val.s : "–"}</span>
      </div>
      <select
        className="fa-in !py-1.5 !px-2 !text-[13px]"
        value={val?.p ?? ""}
        aria-label={`${area} passion`}
        onChange={(e) => onChange({ s: val?.s ?? 5, p: +e.target.value })}
      >
        <option value="" disabled>
          Passion…
        </option>
        {PASSION.map((p, i) => (
          <option key={p} value={i}>
            {p}
          </option>
        ))}
      </select>
    </>
  );
}
