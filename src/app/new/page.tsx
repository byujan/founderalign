import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MAX_FOUNDERS, MIN_FOUNDERS } from "@/lib/sessions";
import { CreateSessionForm } from "@/components/create-session-form";
import { PageShell } from "@/components/shell";

export const metadata: Metadata = { title: "New session" };

export default async function NewSessionPage() {
  const user = await currentUser();
  if (!user) redirect(`/auth/signin?next=${encodeURIComponent("/new")}`);

  const mine = await prisma.participant.findMany({
    where: { userId: user.id },
    include: { session: { include: { participants: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <PageShell narrow>
      <p className="fa-mono text-ink-faint mb-3">New session</p>
      <h1 className="fa-display text-[32px] sm:text-[40px] mb-3">Start a session</h1>
      <p className="text-ink-soft max-w-[52ch] mb-8">
        You&apos;ll get one invite link to share with your potential co-founders. Everyone answers
        blind; the report unlocks when the last person submits.
      </p>

      <CreateSessionForm min={MIN_FOUNDERS} max={MAX_FOUNDERS} />

      {mine.length > 0 && (
        <div className="mt-12">
          <h2 className="fa-display text-2xl mb-4">Your sessions</h2>
          <div className="flex flex-col gap-3">
            {mine.map((p) => {
              const submitted = p.session.participants.filter((x) => x.status === "SUBMITTED").length;
              const total = p.session.participants.length;
              const unlocked =
                (p.session.rosterLocked || total >= p.session.expectedCount) &&
                submitted === total &&
                total >= MIN_FOUNDERS;
              return (
                <Link
                  key={p.id}
                  href={`/s/${p.sessionId}`}
                  className="fa-card flex items-center justify-between gap-4 hover:border-ink-faint transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-bold truncate">
                      {p.session.title ??
                        p.session.participants.map((x) => x.displayName).join(" & ")}
                    </div>
                    <div className="text-ink-soft text-[13px] mt-0.5">
                      {total}/{p.session.expectedCount} founders · {submitted} submitted
                    </div>
                  </div>
                  <span className={`fa-chip ${unlocked ? "ok" : "neutral"}`}>
                    {unlocked ? "report ready" : p.status === "SUBMITTED" ? "waiting" : "your turn"}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </PageShell>
  );
}
