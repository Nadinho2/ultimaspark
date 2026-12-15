import { auth } from "@clerk/nextjs/server";
import { fulfilPayment } from "@/lib/fulfil-payment";
import { getPaymentByCheckoutId } from "@/lib/payments";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ status: "signed_out" }, { status: 401 });

  const checkoutId = new URL(request.url).searchParams.get("checkout_id")?.trim();
  if (!checkoutId) return Response.json({ status: "missing" }, { status: 400 });

  const payment = await getPaymentByCheckoutId(checkoutId).catch(() => null);
  if (!payment || payment.clerk_user_id !== userId) {
    return Response.json({ status: "not_found" }, { status: 404 });
  }
  if (payment.status === "pending") {
    await fulfilPayment({
      eventType: "collection.succeeded",
      checkoutId,
      reference: payment.reference,
      amount: payment.amount_ngn.toFixed(2),
      currency: payment.currency,
      raw: { source: "status_check", checkout_id: checkoutId },
    }).catch(() => null);
  }
  const latest = await getPaymentByCheckoutId(checkoutId).catch(() => payment);
  const row = latest ?? payment;
  return Response.json({
    status: row.status,
    learningType: row.learning_type,
    cohort: row.preferred_cohort,
  });
}
