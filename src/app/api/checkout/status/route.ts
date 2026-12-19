import { cookies } from "next/headers";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { amountsMatch } from "@/lib/bachs-signature";
import { retrieveBachsCheckout } from "@/lib/bachs";
import { fulfilPayment } from "@/lib/fulfil-payment";
import { grantCourseAccess } from "@/lib/grant-course-access";
import { findPendingCheckout, markPendingCheckoutPaid, paidPendingToward } from "@/lib/pending-checkout";
import { getPaymentByReference, getPaymentByCheckoutId } from "@/lib/payments";
import { masteryFullFee } from "@/lib/tuition";

export async function GET(request: Request) {
  const { userId } = await auth();

  const reference = (await cookies()).get("guest_checkout")?.value;
  if (reference && /^guest_(sp|co|oo)_[a-z0-9-]{1,80}_[a-f0-9]{32}$/.test(reference)) {
    const guest = await getPaymentByReference(reference).catch(() => null);
    const requested = new URL(request.url).searchParams.get("checkout_id");
    if (guest?.checkout_id && (!requested || requested === guest.checkout_id) &&
        guest.clerk_user_id === "guest:" + reference) {
      if (guest.status === "pending") {
        await fulfilPayment({
          eventType: "collection.succeeded", checkoutId: guest.checkout_id,
          reference, amount: guest.amount_ngn.toFixed(2), currency: guest.currency,
          raw: { source: "guest_status_check" },
        });
      }
      const latest = await getPaymentByReference(reference);
      return Response.json({ status: latest?.status === "paid" ? "claim" : latest?.status });
    }
  }
  if (!userId) return Response.json({ status: "signed_out" }, { status: 401 });

  const checkoutId = new URL(request.url).searchParams.get("checkout_id")?.trim();
  if (!checkoutId) return Response.json({ status: "missing" }, { status: 400 });

  const payment = await getPaymentByCheckoutId(checkoutId).catch(() => null);
  if (!payment || payment.clerk_user_id !== userId) {
    const pending = await findPendingCheckout(userId, checkoutId).catch(() => null);
    if (!pending) return Response.json({ status: "not_found" }, { status: 404 });
    if (pending.status !== "paid") {
      const session = await retrieveBachsCheckout(checkoutId);
      const paid =
        session?.status === "completed" &&
        (!session.paymentStatus || session.paymentStatus === "succeeded") &&
        session.amount &&
        session.currency &&
        amountsMatch(pending.amount, session.amount, session.currency, pending.currency);
      if (!paid) {
        return Response.json({ status: "pending", learningType: pending.learningType, cohort: pending.cohort });
      }
      await markPendingCheckoutPaid(userId, pending.reference);
    }
    const recorded = await paidPendingToward(userId, pending.courseSlug, pending.learningType, pending.cohort, pending.currency);
    const full = pending.courseSlug === "ai-mastery"
      ? masteryFullFee(pending.learningType, pending.cohort ?? "", pending.currency)
      : null;
    if (full !== null && recorded < full) {
      return Response.json({ status: "partial", learningType: pending.learningType, cohort: pending.cohort });
    }
    await grantCourseAccess(userId, pending.courseSlug, pending.learningType, pending.cohort);
    return Response.json({ status: "paid", learningType: pending.learningType, cohort: pending.cohort });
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
  if (row.status === "paid") {
    const client = await clerkClient();
    const learner = await client.users.getUser(userId);
    const enrolled = Array.isArray(learner.publicMetadata.enrolledCourses)
      ? (learner.publicMetadata.enrolledCourses as string[])
      : [];
    if (!enrolled.includes(row.course_slug)) {
      return Response.json({ status: "partial", learningType: row.learning_type, cohort: row.preferred_cohort });
    }
  }
  return Response.json({
    status: row.status,
    learningType: row.learning_type,
    cohort: row.preferred_cohort,
  });
}
