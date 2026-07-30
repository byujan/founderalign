/**
 * Seed: one fully-submitted 3-founder session (Alex, Jordan, Sam) so the
 * report pages can be developed and verified without walking the whole
 * flow. Sample data adapted from the prototype's SAMPLE_A and JORDAN.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import type { AnswerKind } from "../src/generated/prisma/enums";
import {
  AOR_AREAS,
  OPEN,
  QUESTIONS_VERSION,
  aorKey,
  openKey,
  structuredKey,
  type AorAnswers,
  type OpenAnswers,
  type StructuredAnswers,
} from "../src/lib/questions";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
    ssl: { rejectUnauthorized: false },
  }),
});

type Founder = {
  email: string;
  name: string;
  structured: StructuredAnswers;
  aor: AorAnswers;
  open: OpenAnswers;
};

const ALEX: Founder = {
  email: "alex@example.com",
  name: "Alex",
  structured: {
    hours: 55, location: "Hybrid", funding: "Seed only",
    exit: "Mid exit, 8 figures", timeframe: "3–5 years", sellAt: "$25–100M",
    fire: "Only co-founders jointly", primary: "Mostly, with side commitments",
    runway: "12–24 months", salary: 9, social: "Close friendship",
  },
  aor: {
    Sales: { s: 7, p: 1 }, Marketing: { s: 5, p: 2 }, "Product strategy": { s: 8, p: 3 },
    Design: { s: 6, p: 2 }, Engineering: { s: 9, p: 3 }, Operations: { s: 6, p: 1 },
    Fundraising: { s: 4, p: 1 }, Leadership: { s: 7, p: 2 }, "Company building": { s: 6, p: 2 },
    Recruiting: { s: 5, p: 1 }, Legal: { s: 3, p: 0 }, "Domain skills": { s: 9, p: 3 },
  },
  open: {
    4: "I tend to let small conflicts slide until they're worth raising, then address them directly one-on-one. Handled a technical direction dispute well with a written decision doc; once let a disagreement with a manager fester too long.",
    6: "Long runs and cooking. Red flag: I go quiet and over-polish instead of shipping.",
    16: "Split should reflect risk and stage — not automatically equal. Standard 4-year vesting. Employee pool closer to 10% and topped up at each round.",
    23: "If none of us are excited, that's a real signal. I'd rather sell or wind down than spend a decade on something we resent.",
    25: "I want ownership over what I build and who I build it with. Right now I have runway, energy, and a problem I can't stop thinking about.",
    27: "Control matters to me. I'd rather build something smaller that we steer than maximize outcome under someone else's direction.",
    33: "Yes, if you're deliberate. Intensity in bursts, but I protect health and key relationships — a burned-out founder is a bad asset.",
    45: "Talk it out first, and if we're stuck, sleep on it and revisit with written positions. Chronic stalemates mean the AoR split is wrong.",
    46: "Agree the mechanics up front, and commit to a no-surprises rule: nobody announces a departure that the other first hears about in a meeting.",
    48: "Say it early, even if it's half-formed. I'd want a regular check-in where partnership gripes are on the agenda by default.",
  },
};

const JORDAN: Founder = {
  email: "jordan@example.com",
  name: "Jordan",
  structured: {
    hours: 80, location: "In-person", funding: "Go big — mega rounds",
    exit: "IPO / decade-long build", timeframe: "10+ years", sellAt: "$100M+",
    fire: "Yes — board can", primary: "Yes — sole focus", runway: "6–12 months",
    salary: 6, social: "Occasional socializing",
  },
  aor: {
    Sales: { s: 8, p: 3 }, Marketing: { s: 6, p: 2 }, "Product strategy": { s: 9, p: 3 },
    Design: { s: 4, p: 1 }, Engineering: { s: 3, p: 0 }, Operations: { s: 5, p: 1 },
    Fundraising: { s: 8, p: 3 }, Leadership: { s: 8, p: 2 }, "Company building": { s: 7, p: 3 },
    Recruiting: { s: 7, p: 2 }, Legal: { s: 4, p: 0 }, "Domain skills": { s: 6, p: 2 },
  },
  open: {
    4: "I run toward conflict early — I'd rather have an awkward conversation this week than a resentful one next quarter. Handled a pricing disagreement well by writing up both options; handled a co-worker's underperformance badly once by avoiding it for months.",
    16: "Equal split unless contributions are clearly unequal at the start; 4-year vesting with a 1-year cliff for everyone including founders. Employee pool around 15% early.",
    23: "Excitement follows traction more often than people admit. I'd push us to give it six months of honest effort before pivoting away from something that's working.",
    25: "I want to build a category-defining company, and the timing in our market won't stay open forever. I've been an early employee twice; this time I want the pen.",
    27: "Success over control. I'd step aside for a better operator if it clearly maximized the outcome — equity matters more to me than the title.",
    33: "Honestly, mostly no for the first few years. I think the early phase is a sprint and I plan my life around that, then correct later.",
    45: "Disagree in private, commit in public. For stalemates, whoever owns the AoR decides; if it crosses AoRs, we pick a tiebreaker advisor in advance.",
    46: "Agree on the prenup now: vesting, IP assignment, and a buyout formula, so a divorce is sad but not destructive.",
    48: "Standing monthly retro on the partnership itself, not just the business. Resentment grows in the dark.",
  },
};

const SAM: Founder = {
  email: "sam@example.com",
  name: "Sam",
  structured: {
    hours: 65, location: "Hybrid", funding: "Standard venture path",
    exit: "Large exit, 9 figures", timeframe: "5–10 years", sellAt: "$100M+",
    fire: "Yes — board can", primary: "Yes — sole focus", runway: "Under 6 months",
    salary: 12, social: "Occasional socializing",
  },
  aor: {
    Sales: { s: 5, p: 1 }, Marketing: { s: 8, p: 3 }, "Product strategy": { s: 7, p: 2 },
    Design: { s: 8, p: 3 }, Engineering: { s: 4, p: 1 }, Operations: { s: 7, p: 2 },
    Fundraising: { s: 5, p: 1 }, Leadership: { s: 6, p: 2 }, "Company building": { s: 5, p: 2 },
    Recruiting: { s: 6, p: 2 }, Legal: { s: 2, p: 0 }, "Domain skills": { s: 7, p: 2 },
  },
  open: {
    4: "I try to name the disagreement out loud as soon as I notice it, but I can be blunt. Handled a rebrand fight well by user-testing both directions; once escalated a design review into a personal argument and had to repair it.",
    15: "I'm on a visa that ties me to employment — we'd need to sort founder sponsorship early.",
    16: "Roughly equal with a small premium for whoever goes full-time first. Founder vesting non-negotiable. Pool 12%.",
    23: "I'd want us to sell it. A company nobody loves shows in the product within a year.",
    25: "The problem we're circling has annoyed me for a decade in my own work. I'm done waiting for someone else to fix it.",
    27: "Changing the world sounds grand, but honestly: meaningful ownership of a meaningful outcome. Success over control, with limits.",
    33: "Yes — but only with honest capacity planning. Heroics are a process smell.",
    45: "Written positions, then a live conversation. If we're truly stuck, the person with the AoR calls it and we review the call in a month.",
    46: "Buyout mechanics agreed while we still like each other. And we tell the team the truth about why.",
    48: "A recurring one-on-one with an explicit 'what's bugging you' slot. Resentment is a lagging indicator of unfairness — fix the fairness.",
  },
};

function answerRows(f: Founder) {
  const sensitiveNs = new Set(OPEN.filter((o) => o.sensitive).map((o) => o.n));
  const rows: { questionKey: string; kind: AnswerKind; value: unknown; sensitive: boolean }[] = [];
  for (const [key, value] of Object.entries(f.structured)) {
    if (value !== undefined) rows.push({ questionKey: structuredKey(key), kind: "STRUCTURED", value, sensitive: false });
  }
  for (const area of AOR_AREAS) {
    const v = f.aor[area];
    if (v) rows.push({ questionKey: aorKey(area), kind: "AOR", value: v, sensitive: false });
  }
  for (const [n, text] of Object.entries(f.open)) {
    if (text) rows.push({ questionKey: openKey(Number(n)), kind: "OPEN", value: text, sensitive: sensitiveNs.has(Number(n)) });
  }
  return rows;
}

async function main() {
  const founders = [ALEX, JORDAN, SAM];

  // idempotent: wipe any prior seed session for these users
  await prisma.alignmentSession.deleteMany({ where: { inviteCode: "seed-demo-session-0001" } });

  const users = [];
  for (const f of founders) {
    users.push(
      await prisma.user.upsert({
        where: { email: f.email },
        update: { name: f.name },
        create: { email: f.email, name: f.name },
      })
    );
  }

  const session = await prisma.alignmentSession.create({
    data: {
      inviteCode: "seed-demo-session-0001",
      title: "Demo: Alex, Jordan & Sam",
      createdById: users[0].id,
      expectedCount: 3,
      rosterLocked: true,
      questionsVersion: QUESTIONS_VERSION,
      paidAt: new Date(), // demo the full (paid) report end-to-end
    },
  });

  for (let i = 0; i < founders.length; i++) {
    await prisma.participant.create({
      data: {
        sessionId: session.id,
        userId: users[i].id,
        displayName: founders[i].name,
        role: i === 0 ? "HOST" : "MEMBER",
        status: "SUBMITTED",
        submittedAt: new Date(),
        answers: { create: answerRows(founders[i]).map((r) => ({ ...r, value: r.value as object })) },
      },
    });
  }

  console.log(`Seeded session ${session.id} (invite code ${session.inviteCode})`);
}

main().finally(() => prisma.$disconnect());
