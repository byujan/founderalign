# Founder Alignment

Two-to-five potential co-founders independently and blindly answer the
"50 Questions to Explore with a Potential Co-Founder" questionnaire
(First Round / Gloria Lin / Paul Biggar). Once **everyone** submits, the
session unlocks a shared compatibility report:

1. **Where you stand** (free) — deterministic comparison of the structured
   questions, per founder pair. No AI involved.
2. **Areas of responsibility** (free) — mirrored skill/passion ratings per
   pair, plus a whole-team heatmap for 3+ founders (collisions & hiring gaps).
3. **Discussion guide** (paid) — one Claude call per founder pair over the
   written answers, producing themes + concrete discussion prompts. Paid
   unlock also enables PDF export of the full report.

**Sensitive questions** (coping with stress, visa/legal status) are marked
"discuss in person": the text is stored as the author's private notes, is
never shown to other founders, never included in any report or PDF, and
never sent to the AI (`buildGuidePairs` filters them, and report queries
exclude them at the database level).

## Stack

Next.js (App Router) · **Supabase** (Postgres + Auth) · Prisma 7 ·
Tailwind v4 · Stripe Checkout (one-time payment per session) · Anthropic
SDK (`claude-sonnet-4-6`) · @react-pdf/renderer.

Auth is **Supabase Auth** magic links via `@supabase/ssr` (cookie
sessions, refreshed in `src/middleware.ts`). The app keeps its own `User`
row, auto-provisioned from the Supabase session on first request and
linked by `supabaseId` (`src/lib/auth.ts`). Prisma is the server-side data
layer for all domain tables.

## Setup

### 1. Supabase project

Create a project at [supabase.com](https://supabase.com), then from the
dashboard collect four values into `.env` (see `.env.example`):

| `.env` var | Where in Supabase |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → Data API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API Keys → anon / publishable |
| `DATABASE_URL` | Connect → **Transaction pooler** (port 6543) — runtime |
| `DIRECT_URL` | Connect → **Direct connection** (port 5432) — migrations |

In **Authentication → URL Configuration**, add your redirect URLs:
`http://localhost:3000/auth/callback` for local, plus your production
`https://<domain>/auth/callback`. Supabase's built-in email sends the
magic links out of the box; wire up custom SMTP for production volume.

### 2. Install, migrate, run

```bash
npm install
cp .env.example .env        # paste your Supabase (+ optional Stripe/Anthropic) values
npx prisma migrate deploy   # applies the schema to your Supabase database
npm run dev
```

To seed a demo session (3 founders, already submitted, marked paid) for
poking at the report UI without the full flow:

```bash
npx prisma db seed
```

- **Discussion guide**: without `ANTHROPIC_API_KEY`, generation stores the
  built-in sample guide (status `FALLBACK`, retryable from the UI).
- **Stripe**: without `STRIPE_SECRET_KEY`, the paywall shows "payments not
  configured". With test keys, run `stripe listen --forward-to
  localhost:3000/api/stripe/webhook` and put the printed secret in
  `STRIPE_WEBHOOK_SECRET`. The success redirect also verifies the checkout
  session directly, so local dev works even without the webhook.

Tests: `npm test` (comparison-engine thresholds + sensitive-answer
filtering).

### Local Postgres instead of Supabase DB

The `.env` shipped here points `DATABASE_URL`/`DIRECT_URL` at a local
Postgres so the app runs before Supabase is wired. Auth still needs the
Supabase URL + anon key. Point both DB URLs at Supabase for production.

## Deploying to Vercel

1. Import the repo. Set env vars: `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `DATABASE_URL`, `DIRECT_URL`,
   `NEXT_PUBLIC_APP_URL` (production URL), `STRIPE_SECRET_KEY`,
   `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_USD_CENTS`, `ANTHROPIC_API_KEY`.
2. Add the production `/auth/callback` URL in Supabase Auth settings.
3. Run `prisma migrate deploy` in the build (e.g. build command
   `prisma migrate deploy && next build`).
4. Point a Stripe webhook at `/api/stripe/webhook` for
   `checkout.session.completed`.

## Architecture notes

- **Blind unlock** is enforced server-side by one predicate,
  `sessionFullySubmitted` (`src/lib/sessions.ts`): roster complete AND all
  participants submitted. Every report loader checks it; questionnaire
  loaders only ever query the signed-in participant's own answers.
- Question content is versioned in `src/lib/questions.ts`
  (`questionsVersion` on each session).
- Guides are cached per pair in `PairReport`; a `DONE` guide is never
  regenerated, which also serves as the API rate limit.
