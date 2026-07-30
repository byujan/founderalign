import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireParticipant } from "@/lib/sessions";
import type { AorArea, AorRating } from "@/lib/questions";
import type { Metadata } from "next";
import { Questionnaire } from "@/components/questionnaire";
import { PageShell } from "@/components/shell";

export const metadata: Metadata = { title: "Questionnaire" };

export default async function QuestionnairePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { session, me } = await requireParticipant(id);
  if (me.status === "SUBMITTED") redirect(`/s/${id}`);

  // Only the signed-in participant's own answers are ever loaded here.
  const rows = await prisma.answer.findMany({ where: { participantId: me.id } });

  const initial = {
    structured: {} as Record<string, number | string>,
    open: {} as Record<number, string>,
    aor: {} as Partial<Record<AorArea, AorRating>>,
  };
  for (const r of rows) {
    const [prefix, rest] = [r.questionKey.slice(0, r.questionKey.indexOf(":")), r.questionKey.slice(r.questionKey.indexOf(":") + 1)];
    if (prefix === "s") initial.structured[rest] = r.value as number | string;
    else if (prefix === "o") initial.open[Number(rest)] = r.value as string;
    else if (prefix === "aor") initial.aor[rest as AorArea] = r.value as AorRating;
  }

  const others = session.participants.filter((p) => p.id !== me.id).map((p) => p.displayName);
  const othersLabel =
    others.length === 0
      ? "Your co-founders"
      : others.length === 1
        ? others[0]
        : `${others.slice(0, -1).join(", ")} and ${others[others.length - 1]}`;

  return (
    <PageShell>
      <Questionnaire
        sessionId={session.id}
        displayName={me.displayName}
        othersLabel={othersLabel}
        initial={initial}
      />
    </PageShell>
  );
}
