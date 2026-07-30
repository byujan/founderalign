import { renderToBuffer } from "@react-pdf/renderer";
import { compareGroupAoR } from "@/lib/compare";
import { prisma } from "@/lib/db";
import { allPairs, loadFounderData, pairIds } from "@/lib/report-data";
import { requireParticipant, sessionFullySubmitted } from "@/lib/sessions";
import { ReportPdf, type PdfPair } from "@/components/report-pdf";
import type { GuideItem } from "@/components/report";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { session } = await requireParticipant(id);
  if (!sessionFullySubmitted(session)) {
    return new Response("Report not unlocked yet", { status: 403 });
  }
  if (!session.paidAt) {
    return new Response("PDF export requires the paid unlock", { status: 403 });
  }

  const founders = await loadFounderData(session.participants);
  const reports = await prisma.pairReport.findMany({ where: { sessionId: session.id } });

  const pairs: PdfPair[] = allPairs(founders.length).map(([i, j]) => {
    const a = founders[i];
    const b = founders[j];
    const [pa, pb] = pairIds(a.participant, b.participant);
    const report = reports.find((r) => r.participantAId === pa && r.participantBId === pb);
    const hasGuide = report?.guide && (report.status === "DONE" || report.status === "FALLBACK");
    return {
      a,
      b,
      guide: hasGuide ? (report!.guide as GuideItem[]) : null,
      guideIsFallback: report?.status === "FALLBACK",
    };
  });

  const title =
    session.title ?? session.participants.map((p) => p.displayName).join(" & ");
  const buffer = await renderToBuffer(
    <ReportPdf
      title={title}
      pairs={pairs}
      founders={founders}
      group={compareGroupAoR(founders.map((f) => f.aor))}
    />
  );

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="founder-alignment-report.pdf"`,
    },
  });
}
