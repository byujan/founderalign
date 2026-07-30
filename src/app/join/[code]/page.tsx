import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { JoinSessionForm } from "@/components/join-session-form";
import { PageShell } from "@/components/shell";

export default async function JoinPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const user = await currentUser();
  if (!user) redirect(`/auth/signin?next=${encodeURIComponent(`/join/${code}`)}`);

  const session = await prisma.alignmentSession.findUnique({
    where: { inviteCode: code },
    include: { participants: true },
  });

  if (!session) {
    return (
      <PageShell narrow>
        <p className="fa-mono text-ink-faint mb-3">Invite</p>
        <h1 className="fa-display text-[32px] sm:text-[40px] mb-3">Invite not found</h1>
        <p className="text-ink-soft max-w-[46ch]">
          This invite link isn&apos;t valid. Ask your co-founder to re-send it.
        </p>
      </PageShell>
    );
  }

  if (session.participants.some((p) => p.userId === user.id)) {
    redirect(`/s/${session.id}`);
  }

  const host = session.participants.find((p) => p.role === "HOST");
  const full = session.participants.length >= session.expectedCount;

  if (session.rosterLocked || full) {
    return (
      <PageShell narrow>
        <p className="fa-mono text-ink-faint mb-3">Invite</p>
        <h1 className="fa-display text-[32px] sm:text-[40px] mb-3">This session is closed</h1>
        <p className="text-ink-soft max-w-[48ch]">
          {full
            ? "All founder seats in this session are taken."
            : "The host has locked the roster."}{" "}
          If you were expecting to join, talk to {host?.displayName ?? "the host"}.
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell narrow>
      <p className="fa-mono text-b mb-3">You&apos;re invited</p>
      <h1 className="fa-display text-[32px] sm:text-[40px] mb-3">
        Join <span className="text-a">{host?.displayName ?? "your co-founder"}</span>&apos;s session
      </h1>
      <p className="text-ink-soft max-w-[52ch] mb-8">
        {session.title ? <>&ldquo;{session.title}&rdquo; · </> : null}
        You&apos;ll answer the co-founder questions on your own. {host?.displayName ?? "The host"}{" "}
        can&apos;t see your answers — and you can&apos;t see theirs — until everyone has submitted.
      </p>
      <JoinSessionForm inviteCode={code} />
    </PageShell>
  );
}
