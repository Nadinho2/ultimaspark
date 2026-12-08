import { verifyBachsSignatureV2 } from "@/lib/bachs-signature";
import { fulfilPayment } from "@/lib/fulfil-payment";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.BACHS_WEBHOOK_SECRET?.trim();
  if (!secret) return new Response("Webhook secret is not configured", { status: 500 });

  const rawBody = await request.text();
  const signature = request.headers.get("x-bachs-signature-v2");
  const verified = verifyBachsSignatureV2(rawBody, signature, secret);
  if (!verified.ok) return new Response(verified.reason, { status: 400 });

  let event: {
    id?: string;
    type?: string;
    data?: {
      reference?: string | null;
      checkout_id?: string | null;
      amount?: string | null;
      currency?: string | null;
      status?: string | null;
      payment_status?: string | null;
    };
  };
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const result = await fulfilPayment({
    eventType: event.type ?? "",
    eventId: event.id,
    reference: event.data?.reference,
    checkoutId: event.data?.checkout_id,
    amount: event.data?.amount,
    currency: event.data?.currency,
    chargeStatus: event.type === "checkout.completed" ? event.data?.payment_status : event.data?.status,
    raw: event,
  });

  if (result === "unverified") return new Response("Payment not confirmed yet", { status: 503 });
  return new Response(null, { status: 200 });
}
