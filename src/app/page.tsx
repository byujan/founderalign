import Link from "next/link";
import { formatPrice } from "@/lib/stripe";
import { OPEN, STRUCTURED, AOR_AREAS } from "@/lib/questions";
import { CropMarkArt } from "@/components/shell";

const totalQuestions = OPEN.length + STRUCTURED.length + 1; // +1 for the AoR grid

const STEPS = [
  { n: "01", color: "#14713f", t: "One person starts", d: "Create a session, pick how many founders (2–5), and share one invite link." },
  { n: "02", color: "#8a6a12", t: "Everyone answers blind", d: "Each founder answers on their own. Nobody can see another's answers — not even a preview." },
  { n: "03", color: "#bf3428", t: "The report unlocks", d: "When the last person submits, a shared compatibility report opens for everyone." },
];

export default function LandingPage() {
  return (
    <main className="flex-1 w-full">
      {/* Hero */}
      <section className="fa-container relative overflow-hidden pt-14 pb-16 sm:pt-20 sm:pb-24">
        <CropMarkArt
          className="hidden sm:block absolute top-[30px] right-9 w-[300px] h-[182px]"
          arm={122}
          stroke={8}
          opacity={0.3}
        />
        <CropMarkArt
          className="sm:hidden absolute top-5 right-[18px] w-[150px] h-24"
          arm={62}
          stroke={5}
          opacity={0.28}
        />
        <span className="fa-chip neutral mb-6">For potential co-founders</span>
        <h1 className="fa-display text-[clamp(34px,7vw,70px)] leading-[1.04] mb-6 relative">
          Find out if you should <span className="text-a">build</span>{" "}
          <em className="italic text-b">together.</em>
        </h1>
        <p className="max-w-[54ch] text-lg text-ink-soft mb-8">
          Two to five founders answer the same 50 questions independently and blind. Then you get
          one shared report — alignment, friction, and dealbreakers, no score attached.
        </p>
        <div className="flex gap-3 items-center flex-wrap">
          <Link href="/new" className="fa-btn text-base px-7 py-3.5">
            Start a session
          </Link>
          <Link href="/auth/signin" className="fa-btn ghost text-base px-7 py-3.5">
            Sign in
          </Link>
        </div>
        <p className="fa-mono text-ink-faint mt-6">
          {totalQuestions} questions · 2–5 founders · blind until everyone&apos;s done
        </p>
      </section>

      {/* How it works */}
      <section className="border-y border-line bg-card">
        <div className="fa-container py-16 sm:py-20">
          <h2 className="fa-display text-[24px] sm:text-[31px] mb-2">How it works</h2>
          <p className="text-ink-soft mb-10 max-w-[52ch]">
            Built around one idea: you get the most honest answers when nobody can see anyone
            else&apos;s until everyone has committed to theirs.
          </p>
          <ol className="grid gap-6 sm:grid-cols-3">
            {STEPS.map((s) => (
              <li
                key={s.n}
                className="rounded-2xl border border-line bg-paper p-6"
                style={{ borderTopWidth: 3, borderTopColor: s.color }}
              >
                <span className="fa-mono" style={{ color: s.color }}>
                  {s.n}
                </span>
                <h3 className="fa-display text-[21px] mt-2.5 mb-2">{s.t}</h3>
                <p className="text-ink-soft text-[15px]">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What you get */}
      <section className="fa-container py-16 sm:py-20">
        <h2 className="fa-display text-[24px] sm:text-[31px] mb-2">What the report shows</h2>
        <p className="text-ink-soft mb-10 max-w-[52ch]">
          Three layers, from hard facts to the conversations you need to have.
        </p>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="fa-card">
            <span className="fa-chip ok mb-3">Free</span>
            <h3 className="fa-display text-[22px] mb-2">Where you stand</h3>
            <p className="text-ink-soft text-[15px]">
              A deterministic, side-by-side comparison of the structured questions — hours,
              funding, exit, runway, control — flagged aligned, worth discussing, or a potential
              dealbreaker.
            </p>
          </div>
          <div className="fa-card">
            <span className="fa-chip ok mb-3">Free</span>
            <h3 className="fa-display text-[22px] mb-2">Areas of responsibility</h3>
            <p className="text-ink-soft text-[15px]">
              Your skill and passion across {AOR_AREAS.length} areas, mirrored. See collisions to
              resolve, healthy complements, and the gaps you&apos;ll need to hire for.
            </p>
          </div>
          <div className="rounded-2xl p-[26px] bg-[#100e0a] shadow-[var(--shadow-pop)]">
            <span className="fa-chip mb-3 bg-[#e0a93c]/16 text-[#e0a93c]">Paid unlock</span>
            <h3 className="fa-display text-[22px] mb-2 text-paper">Discussion guide</h3>
            <p className="text-[15px] text-paper/[0.68]">
              An AI-written guide built from your open-ended answers — the specific conversations
              to have, per founder pair. Plus a PDF export of the whole report.
            </p>
          </div>
        </div>
        <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Link href="/new" className="fa-btn">
            Start a session
          </Link>
          <p className="text-ink-soft text-[15px]">
            Free to compare. Unlock the discussion guide + PDF for a one-time{" "}
            <strong className="text-ink">{formatPrice()}</strong> per session.
          </p>
        </div>
      </section>

      {/* Privacy — dark band */}
      <section className="bg-[#100e0a]">
        <div className="fa-container py-14 sm:py-16 grid gap-8 md:grid-cols-2 items-start">
          <div>
            <span className="fa-mono text-[#e0a93c]">Honest by design</span>
            <h2 className="fa-display text-[30px] mt-3 mb-3.5 text-paper">
              Nothing pivotal stays hidden
            </h2>
            <p className="text-paper/[0.66] max-w-[46ch] leading-relaxed">
              Everyone answers independently, and nobody sees anyone else&apos;s answers until the
              whole group submits. Even the hardest topics — how you cope with stress, anything
              affecting your legal status — are shared, because those are exactly the ones worth
              talking through before you commit.
            </p>
          </div>
          <ul className="grid gap-2.5">
            {[
              "No match percentage — compatibility isn't a score.",
              "Nobody sees another founder's answers until everyone submits.",
              "The hard topics are shared too, not swept under the rug.",
              "Sign in with a magic link — no passwords to manage.",
            ].map((t) => (
              <li
                key={t}
                className="flex items-start gap-3.5 border border-paper/[0.14] rounded-xl px-[18px] py-[15px]"
              >
                <span className="text-[#2f9a5c]" aria-hidden>
                  ✓
                </span>
                <span className="text-[15px] text-paper/[0.86]">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="fa-container py-20 text-center">
        <h2 className="fa-display text-[34px] sm:text-[42px] leading-[1.1] mb-4">
          Have the hard conversations <em className="italic text-b">now</em>.
        </h2>
        <p className="text-ink-soft max-w-[44ch] mx-auto mb-8">
          It&apos;s a lot cheaper than having them two years and one cap table later.
        </p>
        <Link href="/new" className="fa-btn text-base px-7 py-3.5">
          Start a session
        </Link>
      </section>
    </main>
  );
}
