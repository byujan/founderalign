/**
 * Canonical question content for the "50 Questions to Explore with a
 * Potential Co-Founder" questionnaire (First Round / Gloria Lin / Paul
 * Biggar), ported 1:1 from the prototype. Sessions record a
 * questionsVersion so this module can evolve without corrupting old data.
 */

export const QUESTIONS_VERSION = 1;

export const PASSION = ["None", "Low", "Medium", "High"] as const;

export const AOR_AREAS = [
  "Sales",
  "Marketing",
  "Product strategy",
  "Design",
  "Engineering",
  "Operations",
  "Fundraising",
  "Leadership",
  "Company building",
  "Recruiting",
  "Legal",
  "Domain skills",
] as const;
export type AorArea = (typeof AOR_AREAS)[number];

export type SliderQuestion = {
  key: string;
  part: number;
  n: number;
  label: string;
  type: "slider";
  min: number;
  max: number;
  step: number;
  unit: string;
};
export type SelectQuestion = {
  key: string;
  part: number;
  n: number;
  label: string;
  type: "select";
  options: readonly string[];
  ordered: boolean;
};
export type StructuredQuestion = SliderQuestion | SelectQuestion;

/* ---------- structured (deterministically comparable) ---------- */
export const STRUCTURED: readonly StructuredQuestion[] = [
  { key: "hours", part: 0, n: 9, label: "Hours per week you're willing to work", type: "slider", min: 0, max: 80, step: 5, unit: "hrs/wk" },
  { key: "location", part: 2, n: 14, label: "Where should the startup be based?", type: "select", options: ["In-person", "Hybrid", "Remote-first"], ordered: true },
  { key: "funding", part: 2, n: 18, label: "How much should we raise?", type: "select", options: ["Bootstrap", "Seed only", "Standard venture path", "Go big — mega rounds"], ordered: true },
  { key: "exit", part: 2, n: 20, label: "Ideal company exit", type: "select", options: ["Sell early, 7 figures", "Mid exit, 8 figures", "Large exit, 9 figures", "IPO / decade-long build"], ordered: true },
  { key: "timeframe", part: 2, n: 21, label: "Timeframe you're signing up for", type: "select", options: ["Under 3 years", "3–5 years", "5–10 years", "10+ years"], ordered: true },
  { key: "sellAt", part: 2, n: 22, label: "Number you'd sell at", type: "select", options: ["Under $5M", "$5–25M", "$25–100M", "$100M+", "Wouldn't sell"], ordered: true },
  { key: "fire", part: 2, n: 24, label: "Can a co-founder be fired?", type: "select", options: ["Yes — board can", "Only co-founders jointly", "No one can"], ordered: false },
  { key: "primary", part: 4, n: 34, label: "Will this company be your primary activity?", type: "select", options: ["Yes — sole focus", "Mostly, with side commitments", "Part-time for now"], ordered: true },
  { key: "runway", part: 4, n: 36, label: "Personal runway", type: "select", options: ["Under 6 months", "6–12 months", "12–24 months", "24+ months"], ordered: true },
  { key: "salary", part: 4, n: 37, label: "Minimum monthly salary to survive", type: "slider", min: 0, max: 20, step: 1, unit: "$k/mo" },
  { key: "social", part: 5, n: 42, label: "Working & socializing with coworkers", type: "select", options: ["Strictly professional", "Occasional socializing", "Close friendship"], ordered: true },
];

/* ---------- questionnaire parts ---------- */
export const PARTS = [
  { id: 0, name: "How you operate", roman: "Part 0" },
  { id: 1, name: "Roles", roman: "Part I" },
  { id: 2, name: "Corporate structure & funding", roman: "Part II" },
  { id: 3, name: "Personal motivation", roman: "Part III" },
  { id: 4, name: "Commitment & finances", roman: "Part IV" },
  { id: 5, name: "Team culture", roman: "Part V" },
  { id: 6, name: "Co-founder relationship", roman: "Part VI" },
] as const;

export type OpenQuestion = { n: number; part: number; q: string; sensitive?: boolean };

/* ---------- open-ended questions ----------
 * Questions flagged `sensitive` are "discuss in person": the raw text is
 * stored, visible only to its author, and is NEVER sent to the AI or
 * included in any report. */
export const OPEN: readonly OpenQuestion[] = [
  { n: 1, part: 0, q: "What are your strengths and superpowers (beyond functional expertise)?" },
  { n: 2, part: 0, q: "What are your weaknesses? How do you compensate for them?" },
  { n: 3, part: 0, q: "What words would your co-workers use to describe you?" },
  { n: 4, part: 0, q: "How do you deal with conflict? A time you handled it well — and a time you didn't." },
  { n: 5, part: 0, q: "The worst interpersonal conflict you've dealt with. How did you handle it?" },
  { n: 6, part: 0, q: "How do you cope with stress? Any red flags I can help watch for?", sensitive: true },
  { n: 7, part: 0, q: "How do you arrive at your convictions? Key mental models you use?" },
  { n: 8, part: 0, q: "Describe your work style and personal productivity techniques." },
  { n: 10, part: 1, q: "Your role before product/market fit — and after?" },
  { n: 11, part: 1, q: "How do you see your role changing as the company scales?" },
  { n: 12, part: 1, q: "If your role becomes unavailable (e.g. board hires a professional CEO), what next?" },
  { n: 15, part: 2, q: "Anything that may materially affect your time or legal status as a founder?", sensitive: true },
  { n: 16, part: 2, q: "How should founder equity be set? Philosophy on the employee pool?" },
  { n: 17, part: 2, q: "Approach to employee compensation — cash and equity?" },
  { n: 19, part: 2, q: "What matters most in a funder or board member?" },
  { n: 23, part: 2, q: "What if we find product/market fit but no founder is excited about the product?" },
  { n: 25, part: 3, q: "Why start a company — in general, and right now?" },
  { n: 26, part: 3, q: "What is success to you? What motivates you personally?" },
  { n: 27, part: 3, q: "Is your objective “getting rich” or “changing the world”? Control or success?" },
  { n: 28, part: 3, q: "What makes you gritty?" },
  { n: 29, part: 3, q: "Who do you admire most, and why?" },
  { n: 30, part: 3, q: "What are you most proud of so far?" },
  { n: 31, part: 3, q: "When have you taken a chance or an unpopular stance?" },
  { n: 32, part: 3, q: "Products and companies you love — and why?" },
  { n: 33, part: 3, q: "Can you build a wildly successful company without burning out?" },
  { n: 35, part: 4, q: "Expected time commitment now — and in 6 months? 2 years?" },
  { n: 38, part: 4, q: "Policy on co-founders advising or consulting elsewhere?" },
  { n: 39, part: 5, q: "It would make you proud to hear people describe this company's culture as…" },
  { n: 40, part: 5, q: "Philosophy on attracting and retaining great people?" },
  { n: 41, part: 5, q: "How would you get the most out of your team?" },
  { n: 43, part: 5, q: "How important is diversity & inclusion? How would you act on it?" },
  { n: 44, part: 6, q: "How will we prioritize our co-founder relationship as things get busy?" },
  { n: 45, part: 6, q: "How would we resolve personal conflict between ourselves? Stalemates?" },
  { n: 46, part: 6, q: "How would you handle a startup divorce?" },
  { n: 47, part: 6, q: "What happens if we aren't growing? How would we diagnose it?" },
  { n: 48, part: 6, q: "How would you deal with slow-building resentment in the partnership?" },
  { n: 49, part: 6, q: "How would you think about bringing on a third co-founder?" },
  { n: 50, part: 6, q: "How are we going to make each other successful?" },
];

/* ---------- answer key helpers (Answer.questionKey) ---------- */
export const structuredKey = (key: string) => `s:${key}`;
export const openKey = (n: number) => `o:${n}`;
export const aorKey = (area: AorArea) => `aor:${area}`;

export const SENSITIVE_OPEN_NS = new Set(OPEN.filter((o) => o.sensitive).map((o) => o.n));

export const structuredForPart = (p: number) => STRUCTURED.filter((q) => q.part === p);
export const openForPart = (p: number) => OPEN.filter((q) => q.part === p);

/* ---------- answer value types ---------- */
export type AorRating = { s: number; p: number };
export type StructuredAnswers = Record<string, number | string | undefined>;
export type OpenAnswers = Record<number, string | undefined>;
export type AorAnswers = Partial<Record<AorArea, AorRating>>;
