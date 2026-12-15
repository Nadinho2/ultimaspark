import { amountsMatch, verifyBachsSignatureV2 } from "@/lib/bachs-signature";
import { retrieveBachsCheckout } from "@/lib/bachs";
import { fulfilPayment } from "@/lib/fulfil-payment";
import { grantCourseAccess } from "@/lib/grant-course-access";
import { isLearningType } from "@/lib/learning-offers";
import { findPendingCheckout, markPendingCheckoutPaid, paidPendingToward } from "@/lib/pending-checkout";
import { masteryFullFee } from "@/lib/tuition";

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
      metadata?: {
        clerk_user_id?: string;
        course_slug?: string;
        learning_type?: string;
        preferred_cohort?: string;
      };
    };
  };
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  let result: Awaited<ReturnType<typeof fulfilPayment>> = "not_found";
  try {
    result = await fulfilPayment({
      eventType: event.type ?? "",
      eventId: event.id,
      reference: event.data?.reference,
      checkoutId: event.data?.checkout_id,
      amount: event.data?.amount,
      currency: event.data?.currency,
      chargeStatus: event.type === "checkout.completed" ? event.data?.payment_status : event.data?.status,
      raw: event,
    });
  } catch {
    result = "not_found";
  }

  if (result === "not_found") {
    const meta = event.data?.metadata;
    const clerkUserId = meta?.clerk_user_id?.trim() ?? "";
    const checkoutId = event.data?.checkout_id?.trim() ?? "";
    const learningType = meta?.learning_type && isLearningType(meta.learning_type) ? meta.learning_type : null;
    if (clerkUserId && checkoutId && learningType && meta?.course_slug) {
      const pending = await findPendingCheckout(clerkUserId, checkoutId).catch(() => null);
      const session = await retrieveBachsCheckout(checkoutId);
      const confirmed =
        pending &&
        pending.status !== "paid" &&
        session?.status === "completed" &&
        (!session.paymentStatus || session.paymentStatus === "succeeded") &&
        session.amount &&
        session.currency &&
        amountsMatch(pending.amount, session.amount, session.currency, pending.currency);
      if (confirmed && pending) {
        await markPendingCheckoutPaid(clerkUserId, pending.reference);
        const recorded = await paidPendingToward(
          clerkUserId,
          pending.courseSlug,
          learningType,
          pending.cohort,
          pending.currency,
        );
        const full = pending.courseSlug === "ai-mastery"
          ? masteryFullFee(learningType, pending.cohort ?? "", pending.currency)
          : null;
        if (full === null || recorded >= full) {
          await grantCourseAccess(clerkUserId, pending.courseSlug, learningType, pending.cohort);
        }
      }
    }
  }

  if (result === "unverified") return new Response("Payment not confirmed yet", { status: 503 });
  return new Response(null, { status: 200 });
}
