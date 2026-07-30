import Link from "next/link";
import { compareAoR, compareGroupAoR, compareStructured, spineCounts } from "@/lib/compare";
import { allPairs, loadFounderData } from "@/lib/report-data";
import type { Metadata } from "next";
import { confirmCheckout } from "@/app/actions/payment-actions";
import { requireParticipant, sessionFullySubmitted } from "@/lib/sessions";

export const metadata: Metadata = { title: "Report" };
import { AorBars, GroupHeatmap, Legend, Spine, VerdictChips, WrittenAnswers } from "@/components/report";
import { PaidSection } from "@/components/paid-section";
import { CropMarkArt, PageShell } from "@/components/shell";

export default async function ReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pair?: string; cs?: string }>;
}) {
  const { id } = await params;
  const { pair, cs } = await searchParams;
  const { session, me } = await requireParticipant(id);

  // Returning from Stripe Checkout before the webhook has landed:
  // verify directly with Stripe and mark the session paid.
  if (!session.paidAt && cs) {
    if (await confirmCheckout(session.id, cs)) session.paidAt = new Date();
  }

  if (!sessionFullySubmitted(session)) {
    const waiting = session.participants.filter((p) => p.status !== "SUBMITTED");
    const notJoined = Math.max(0, session.expectedCount - session.participants.length);
    return (
      <PageShell narrow>
        <span className="relative block w-11 h-7 mb-4">
          <CropMarkArt className="absolute inset-0" arm={17} stroke={3} opacity={0.35} />
        </span>
        <p className="fa-mono text-ink-faint mb-3">Report</p>
        <h1 className="fa-display text-[32px] sm:text-[40px] mb-3">Still locked</h1>
        <p className="text-ink-soft max-w-[52ch] mb-2">
          The report unlocks when every founder has joined and submitted — that&apos;s what keeps
          everyone&apos;s answers honest and blind.
        </p>
        <ul className="text-ink-soft text-sm list-disc pl-5 mb-7">
          {waiting.length > 0 && (
            <li>Waiting on {waiting.map((p) => p.displayName).join(", ")} to submit.</li>
          )}
          {notJoined > 0 && (
            <li>
              {notJoined} founder{notJoined === 1 ? "" : "s"} {notJoined === 1 ? "hasn't" : "haven't"}{" "}
              joined yet.
            </li>
          )}
        </ul>
        <Link href={`/s/${id}`} className="fa-btn ghost">
          Back to session
        </Link>
      </PageShell>
    );
  }

  const founders = await loadFounderData(session.participants);
  const pairs = allPairs(founders.length);
  const selected = pairs.find(([i, j]) => `${i}-${j}` === pair) ?? pairs[0];
  const [ai, bi] = selected;
  const A = founders[ai];
  const B = founders[bi];

  const spine = compareStructured(A.structured, B.structured);
  const counts = spineCounts(spine);
  const aorCmp = compareAoR(A.aor, B.aor);
  const group = compareGroupAoR(founders.map((f) => f.aor));

  return (
    <PageShell>
      <p className="fa-mono text-ink-faint mb-3">Alignment report</p>
      <h1 className="fa-display text-[clamp(28px,5vw,44px)]">
        <span className="text-a">{A.participant.displayName}</span>{" "}
        <span className="text-ink-faint">&amp;</span>{" "}
        <span className="text-b">{B.participant.displayName}</span>
      </h1>
      <div
        className="h-[3px] w-[220px] mt-3 rounded-full"
        style={{ background: "linear-gradient(90deg, #14713f, #8a6a12, #bf3428)" }}
      />
      <p className="text-ink-soft max-w-[60ch] mt-3">
        No match percentage on purpose. Compatibility isn&apos;t a score — it&apos;s a set of
        conversations you either have now, or have later under pressure.
      </p>

      {pairs.length > 1 && (
        <div className="mt-6">
          <p className="fa-label mb-2">Compare</p>
          <div className="flex gap-2 flex-wrap">
            {pairs.map(([i, j]) => {
              const active = i === ai && j === bi;
              return (
                <Link
                  key={`${i}-${j}`}
                  href={`/s/${id}/report?pair=${i}-${j}`}
                  className={`fa-btn small ${active ? "accent" : "ghost"}`}
                  scroll={false}
                >
                  {founders[i].participant.displayName} &amp; {founders[j].participant.displayName}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-6">
        <VerdictChips counts={counts} />
      </div>

      <section className="mt-10">
        <h2 className="fa-display text-[24px] sm:text-[31px] mb-1.5">Where you stand</h2>
        <p className="text-ink-soft text-sm">
          Deterministic — computed from the structured questions, no AI involved.
        </p>
        <Legend />
        <Spine rows={spine} aName={A.participant.displayName} bName={B.participant.displayName} />
      </section>

      <section className="mt-12">
        <h2 className="fa-display text-[24px] sm:text-[31px] mb-1.5">Areas of responsibility</h2>
        <p className="text-ink-soft text-sm max-w-[70ch]">
          Skill self-ratings, mirrored. Overlap on high-skill/high-passion areas is a collision to
          resolve; big gaps are healthy complements; areas where you&apos;re both weak are hiring
          priorities.
        </p>
        <AorBars
          a={A}
          b={B}
          cmp={aorCmp}
          aName={A.participant.displayName}
          bName={B.participant.displayName}
        />

        {founders.length > 2 && (
          <div className="mt-8">
            <h3 className="fa-display text-[21px] mb-1.5">The whole founding team</h3>
            <p className="text-ink-soft text-sm max-w-[70ch]">
              Skill ratings across all {founders.length} founders. A collision means two or more of
              you claim the same high-skill, high-passion territory; a hiring gap is an area where
              nobody is strong.
            </p>
            <GroupHeatmap founders={founders} group={group} />
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="fa-display text-[24px] sm:text-[31px] mb-1.5">In your own words</h2>
        <p className="text-ink-soft text-sm max-w-[70ch]">
          The written answers, side by side — expand a section to read them. Sensitive topics are
          included and flagged, since they&apos;re some of the most important to talk through.
        </p>
        <div className="mt-4">
          <WrittenAnswers
            a={A}
            b={B}
            aName={A.participant.displayName}
            bName={B.participant.displayName}
          />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="fa-display text-[24px] sm:text-[31px] mb-1.5">Discussion guide</h2>
        <PaidSection session={session} me={me} founders={founders} selectedPair={[ai, bi]} />
      </section>

      <div className="flex gap-2.5 mt-12">
        <Link href={`/s/${id}`} className="fa-btn ghost">
          Back to session
        </Link>
      </div>
    </PageShell>
  );
}
