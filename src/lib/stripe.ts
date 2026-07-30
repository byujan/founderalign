import Stripe from "stripe";

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export const PRICE_USD_CENTS = Number(process.env.STRIPE_PRICE_USD_CENTS ?? 4900);

export function formatPrice(cents = PRICE_USD_CENTS): string {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}
