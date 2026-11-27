import { NextResponse } from "next/server";
import { CheckoutError, checkoutRequestSchema, createCheckoutSession } from "@/lib/commerce/checkout";

/** POST { lines: [{ productId, variantKey, quantity }] } → { url } (Stripe Checkout) */
export async function POST(request: Request) {
  const parsed = checkoutRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Panier invalide." }, { status: 400 });
  }
  try {
    const url = await createCheckoutSession(parsed.data);
    return NextResponse.json({ url });
  } catch (err) {
    if (err instanceof CheckoutError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error("[checkout]", err);
    return NextResponse.json({ error: "Le paiement est momentanément indisponible." }, { status: 500 });
  }
}
