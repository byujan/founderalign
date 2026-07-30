import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 500 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const checkout = event.data.object;
    const sessionId = checkout.client_reference_id;
    if (sessionId && checkout.payment_status === "paid") {
      await prisma.alignmentSession
        .update({
          where: { id: sessionId, paidAt: null },
          data: { paidAt: new Date(), stripeCheckoutSessionId: checkout.id },
        })
        .catch(() => undefined); // unknown session or already paid — idempotent no-op
    }
  }

  return NextResponse.json({ received: true });
}
