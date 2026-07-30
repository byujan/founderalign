/**
 * PDF document for the full report (all pairs, all layers). Rendered
 * server-side by the /s/[id]/report/pdf route. Sensitive answers never
 * reach this component: FounderData is built with them excluded.
 */
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { compareAoR, compareStructured, type SpineRow } from "@/lib/compare";
import type { GroupAor } from "@/lib/compare";
import { AOR_AREAS, OPEN, PARTS } from "@/lib/questions";
import { fmtVal, type GuideItem } from "./report";
import type { FounderData } from "@/lib/report-data";

const COLORS = {
  ink: "#17140f",
  soft: "#5c554a",
  line: "#d6cfbe",
  a: "#14713f",
  b: "#bf3428",
  aligned: "#14713f",
  discuss: "#c9930f",
  risk: "#bf3428",
  missing: "#8d857a",
};

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, color: COLORS.ink, fontFamily: "Courier" },
  h1: { fontSize: 22, marginBottom: 4 },
  h2: { fontSize: 15, marginTop: 16, marginBottom: 6 },
  soft: { color: COLORS.soft },
  small: { fontSize: 8, color: COLORS.soft },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: COLORS.line, paddingVertical: 4 },
  cellQ: { width: "34%", paddingRight: 6 },
  cellV: { width: "24%", paddingRight: 6 },
  cellVerdict: { width: "18%" },
  guideCard: { borderLeftWidth: 3, paddingLeft: 8, marginBottom: 8 },
});

export type PdfPair = {
  a: FounderData;
  b: FounderData;
  guide: GuideItem[] | null;
  guideIsFallback: boolean;
};

function verdictColor(v: string) {
  return (COLORS as Record<string, string>)[v] ?? COLORS.soft;
}

function SpineTable({ rows, aName, bName }: { rows: SpineRow[]; aName: string; bName: string }) {
  return (
    <View>
      <View style={styles.row}>
        <Text style={[styles.cellQ, styles.small]}>Question</Text>
        <Text style={[styles.cellV, styles.small, { color: COLORS.a }]}>{aName}</Text>
        <Text style={[styles.cellV, styles.small, { color: COLORS.b }]}>{bName}</Text>
        <Text style={[styles.cellVerdict, styles.small]}>Verdict</Text>
      </View>
      {rows.map((r) => (
        <View key={r.q.key} style={styles.row} wrap={false}>
          <Text style={styles.cellQ}>
            {r.q.n}. {r.q.label}
          </Text>
          <Text style={[styles.cellV, { color: COLORS.a }]}>{String(fmtVal(r.q, r.av))}</Text>
          <Text style={[styles.cellV, { color: COLORS.b }]}>{String(fmtVal(r.q, r.bv))}</Text>
          <View style={styles.cellVerdict}>
            <Text style={{ color: verdictColor(r.verdict) }}>
              {r.verdict === "missing" ? "skipped" : r.verdict}
            </Text>
            {r.note ? <Text style={styles.small}>{r.note}</Text> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

function WrittenAnswers({ a, b, aName, bName }: { a: FounderData; b: FounderData; aName: string; bName: string }) {
  const groups = PARTS.map((part) => ({
    part,
    questions: OPEN.filter((q) => q.part === part.id),
  }));

  return (
    <View>
      <Text style={[styles.h2, { fontSize: 12 }]}>In their own words</Text>
      {groups.map(({ part, questions }) => (
        <View key={part.id}>
          <Text style={[styles.small, { marginTop: 6, marginBottom: 2 }]}>
            {part.roman} · {part.name}
          </Text>
          {questions.map((q) => (
            <View key={q.n} style={{ marginBottom: 8 }} wrap={false}>
              <Text style={{ fontFamily: "Courier-Bold", marginBottom: 3 }}>
                {q.n}. {q.q}
                {q.sensitive ? "  [sensitive]" : ""}
              </Text>
              <Text style={{ color: COLORS.a }}>{aName}</Text>
              <Text style={[styles.soft, { marginBottom: 3 }]}>{(a.open[q.n] ?? "").trim() || "Skipped."}</Text>
              <Text style={{ color: COLORS.b }}>{bName}</Text>
              <Text style={styles.soft}>{(b.open[q.n] ?? "").trim() || "Skipped."}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function AorList({ label, areas, color }: { label: string; areas: string[]; color: string }) {
  if (areas.length === 0) return null;
  return (
    <Text style={{ marginBottom: 2 }}>
      <Text style={{ color }}>{label}: </Text>
      {areas.join(", ")}
    </Text>
  );
}

export function ReportPdf({
  title,
  pairs,
  founders,
  group,
}: {
  title: string;
  pairs: PdfPair[];
  founders: FounderData[];
  group: GroupAor;
}) {
  return (
    <Document title={title}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>Founder Alignment — {title}</Text>
        <Text style={styles.soft}>
          Answered blind by {founders.map((f) => f.participant.displayName).join(", ")}. No match
          percentage on purpose: compatibility is a set of conversations, not a score.
        </Text>
        <Text style={[styles.small, { marginTop: 4 }]}>
          Sensitive topics (stress &amp; wellbeing, visa/legal status) are flagged [sensitive] and
          included here — they&apos;re some of the most important to discuss together.
        </Text>

        {pairs.map(({ a, b, guide, guideIsFallback }) => {
          const spine = compareStructured(a.structured, b.structured);
          const aor = compareAoR(a.aor, b.aor);
          const aName = a.participant.displayName;
          const bName = b.participant.displayName;
          return (
            <View key={`${a.participant.id}-${b.participant.id}`}>
              <Text style={[styles.h2, { marginTop: 24 }]}>
                <Text style={{ color: COLORS.a }}>{aName}</Text> &amp;{" "}
                <Text style={{ color: COLORS.b }}>{bName}</Text>
              </Text>

              <Text style={[styles.small, { marginBottom: 4 }]}>Where you stand (deterministic, no AI)</Text>
              <SpineTable rows={spine} aName={aName} bName={bName} />

              <Text style={[styles.h2, { fontSize: 12 }]}>Areas of responsibility</Text>
              <AorList label="Collisions (both strong + passionate)" areas={aor.collisions} color={COLORS.risk} />
              <AorList label="Both weak (hiring priorities)" areas={aor.gaps} color={COLORS.discuss} />
              <AorList label="Complements (healthy split)" areas={aor.complements} color={COLORS.aligned} />
              {aor.collisions.length + aor.gaps.length + aor.complements.length === 0 && (
                <Text style={styles.soft}>No notable collisions, gaps, or complements.</Text>
              )}

              <WrittenAnswers a={a} b={b} aName={aName} bName={bName} />

              {guide && (
                <View>
                  <Text style={[styles.h2, { fontSize: 12 }]}>
                    Discussion guide{guideIsFallback ? " (sample — live generation unavailable)" : ""}
                  </Text>
                  {guide.map((g, i) => (
                    <View key={i} style={[styles.guideCard, { borderLeftColor: verdictColor(g.verdict) }]} wrap={false}>
                      <Text style={{ fontFamily: "Courier-Bold" }}>{g.category}</Text>
                      <Text style={styles.soft}>{g.rationale}</Text>
                      <Text style={{ marginTop: 2 }}>Talk about: {g.prompt}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })}

        {founders.length > 2 && (
          <View>
            <Text style={styles.h2}>The whole founding team</Text>
            {AOR_AREAS.map((area) => (
              <View key={area} style={styles.row} wrap={false}>
                <Text style={styles.cellQ}>{area}</Text>
                <Text style={{ width: "48%" }}>
                  {founders
                    .map((f) => `${f.participant.displayName}: ${f.aor[area]?.s ?? "—"}/10`)
                    .join("   ")}
                </Text>
                <Text style={{ width: "18%", color: COLORS.risk }}>
                  {group.groupCollisions.includes(area)
                    ? "collision"
                    : group.groupGaps.includes(area)
                      ? "hiring gap"
                      : ""}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}
