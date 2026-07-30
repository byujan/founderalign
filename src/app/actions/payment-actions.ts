"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireParticipant, sessionFullySubmitted } from "@/lib/sessions";
import { getStripe, PRICE_USD_CENTS } from "@/lib/stripe";

export async function createCheckoutSession(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");
  const { session } = await requireParticipant(sessionId);
  if (session.paidAt) redirect(`/s/${sessionId}/report`);
  if (!sessionFullySubmitted(session)) throw new Error("The report isn't unlocked yet.");

  const stripe = getStripe();
  if (!stripe) throw new Error("Payments aren't configured (missing STRIPE_SECRET_KEY).");

  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const checkout = await stripe.checkout.sessions.create({
    mode: "payment",
    client_reference_id: session.id,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: PRICE_USD_CENTS,
          product_data: {
            name: "Founder Alignment — full report unlock",
            description:
              "AI discussion guide for every founder pair, plus PDF export. One-time payment for the whole session.",
          },
        },
      },
    ],
    success_url: `${base}/s/${session.id}/report?cs={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/s/${session.id}/report`,
  });
  if (!checkout.url) throw new Error("Stripe did not return a checkout URL.");
  redirect(checkout.url);
}

/**
 * Fallback confirmation for environments where the webhook hasn't fired
 * yet (or isn't configured, e.g. local dev): verify the checkout session
 * directly with Stripe. The webhook remains the source of truth in prod.
 */
export async function confirmCheckout(sessionId: string, checkoutSessionId: string) {
  const stripe = getStripe();
  if (!stripe) return false;
  const checkout = await stripe.checkout.sessions.retrieve(checkoutSessionId);
  if (checkout.client_reference_id !== sessionId || checkout.payment_status !== "paid") {
    return false;
  }
  await prisma.alignmentSession.update({
    where: { id: sessionId, paidAt: null },
    data: { paidAt: new Date(), stripeCheckoutSessionId: checkout.id },
  }).catch(() => undefined); // already marked paid — fine
  return true;
}
