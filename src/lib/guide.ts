/**
 * Discussion-guide generation: one OpenAI call per completed founder pair,
 * using non-sensitive open-ended answers only (buildGuidePairs enforces the
 * exclusion). Output shape is enforced via strict JSON-schema structured
 * output.
 */
import type { GuideItem } from "@/components/report";
import { buildGuidePairs } from "./guide-payload";
import type { OpenAnswers } from "./questions";

export const GUIDE_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

export const FALLBACK_GUIDE: GuideItem[] = [
  { category: "Conflict style", verdict: "discuss", rationale: "One of you raises conflict immediately; the other lets small things slide until they matter. Neither is wrong, but the mismatch itself causes friction: the early-raiser reads silence as agreement.", prompt: "Agree on a norm: what's the maximum time a known disagreement can go unspoken?" },
  { category: "Control vs. outcome", verdict: "risk", rationale: "One of you would step aside for a better operator; the other explicitly values keeping control, even at the cost of a bigger outcome. This decides who you raise from and whether you'd take a strong lead with board control.", prompt: "Walk through a concrete scenario: a top-tier fund offers 3x the valuation but wants the option to replace the CEO. Do you take it?" },
  { category: "Pace & burnout", verdict: "discuss", rationale: "One of you plans a multi-year sprint and accepts the cost; the other treats sustainability as a hard constraint. Combined with a large gap in weekly hours, resentment risk is real in both directions.", prompt: "Define what a 'normal week' and a 'crunch week' look like — and how many crunch weeks per quarter are acceptable." },
  { category: "Equity philosophy", verdict: "discuss", rationale: "Equal-split-by-default vs. split-reflects-risk is a classic early rupture. You also differ on employee pool size.", prompt: "Put real numbers on the table before incorporation, including what happens if one founder goes part-time." },
  { category: "Partnership maintenance", verdict: "aligned", rationale: "You both independently proposed a recurring, explicit check-in on the partnership itself, and both want divorce mechanics agreed in advance. This is a strong foundation.", prompt: "Book the recurring partnership retro now, before it's needed." },
];

// Strict JSON-schema structured output: root must be an object, every object
// needs additionalProperties:false and all keys required.
const RESPONSE_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "discussion_guide",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        items: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              category: { type: "string", description: "Short theme name, e.g. 'Conflict style'" },
              verdict: { type: "string", enum: ["aligned", "discuss", "risk"] },
              rationale: { type: "string", description: "2 sentences max, referencing both founders' answers by name" },
              prompt: { type: "string", description: "One concrete discussion question" },
            },
            required: ["category", "verdict", "rationale", "prompt"],
          },
        },
      },
      required: ["items"],
    },
  },
} as const;

export async function generateGuideItems(
  aName: string,
  aOpen: OpenAnswers,
  bName: string,
  bOpen: OpenAnswers
): Promise<GuideItem[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured");

  const pairs = buildGuidePairs(aOpen, bOpen);
  if (pairs.length === 0) throw new Error("No mutual open-ended answers to analyze");

  const prompt =
    `Two potential co-founders, ${aName} ("a") and ${bName} ("b"), answered the same questionnaire ` +
    `independently and could not see each other's answers. Do NOT score them. Identify the most ` +
    `meaningful themes (at most 5) across their answers, classify each as aligned / discuss / risk, and ` +
    `produce one concrete discussion prompt per theme. Reference what each person actually wrote ` +
    `(rationale: 2 sentences max).\n\nAnswers (q = question, a = ${aName}, b = ${bName}):\n${JSON.stringify(pairs)}`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: GUIDE_MODEL,
      messages: [
        {
          role: "system",
          content:
            "You are an expert analyzing co-founder compatibility. You find the conversations two founders need to have — you never reduce them to a score.",
        },
        { role: "user", content: prompt },
      ],
      response_format: RESPONSE_FORMAT,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    const detail = data?.error?.message ?? JSON.stringify(data).slice(0, 300);
    throw new Error(`OpenAI error ${res.status}: ${detail}`);
  }

  const content: string = data?.choices?.[0]?.message?.content ?? "";
  const parsed = JSON.parse(content);
  const items: GuideItem[] = parsed?.items;
  if (!Array.isArray(items) || items.length === 0) throw new Error("Model returned no guide items");

  return items.slice(0, 5).map((g) => ({
    category: String(g.category),
    verdict: g.verdict === "aligned" || g.verdict === "risk" ? g.verdict : "discuss",
    rationale: String(g.rationale),
    prompt: String(g.prompt),
  }));
}
