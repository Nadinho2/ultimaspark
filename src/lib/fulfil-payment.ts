import { decideFulfilment } from "@/lib/bachs-signature";
import { retrieveBachsCheckout } from "@/lib/bachs";
import { grantCourseAccess } from "@/lib/grant-course-access";
import { getPaymentByCheckoutId, getPaymentByReference, listPaidPaymentsForUser, markPayment, type PaymentRow } from "@/lib/payments";
import { lessonsOpen, masteryFullFee, paidToward } from "@/lib/tuition";

export type FulfilInput = {
  eventType: string;
  eventId?: string | null;
  reference?: string | null;
  checkoutId?: string | null;
  amount?: string | null;
  currency?: string | null;
  chargeStatus?: string | null;
  raw: unknown;
};

export type FulfilResult = "granted" | "already_paid" | "ignored" | "rejected" | "not_found" | "marked" | "unverified";

async function confirmedByApi(payment: PaymentRow, checkoutId: string | null): Promise<boolean> {
  if (!checkoutId) return false;
  const session = await retrieveBachsCheckout(checkoutId);
  if (!session) return false;
  if (session.status !== "completed") return false;
  if (session.paymentStatus && session.paymentStatus !== "succeeded") return false;
  if (session.reference && session.reference !== payment.reference) return false;
  if (!session.amount || !session.currency) return false;
  if (session.amount && session.currency) {
    const decision = decideFulfilment({
      currentStatus: "pending",
      eventType: "collection.succeeded",
      expectedAmountNgn: payment.amount_ngn,
      expectedCurrency: payment.currency,
      eventAmount: session.amount,
      eventCurrency: session.currency,
    });
    return decision === "grant";
  }
  return true;
}

export async function fulfilPayment(input: FulfilInput): Promise<FulfilResult> {
  const payment = input.reference
    ? await getPaymentByReference(input.reference)
    : input.checkoutId
      ? await getPaymentByCheckoutId(input.checkoutId)
      : null;
  if (!payment) return "not_found";

  const decision = decideFulfilment({
    currentStatus: payment.status,
    eventType: input.eventType,
    expectedAmountNgn: Number(payment.amount_ngn),
    expectedCurrency: payment.currency,
    eventAmount: input.amount ?? null,
    eventCurrency: input.currency ?? null,
    chargeStatus: input.chargeStatus,
  });

  if (decision === "ignore_already_paid" || decision === "ignore") return decision === "ignore" ? "ignored" : "already_paid";
  if (decision === "reject_amount") return "rejected";
  if (decision === "mark_failed") {
    await markPayment(payment.reference, "failed", input.raw);
    return "marked";
  }
  if (decision === "mark_expired") {
    await markPayment(payment.reference, "expired", input.raw);
    return "marked";
  }

  if (payment.checkout_id && input.checkoutId && payment.checkout_id !== input.checkoutId) return "rejected";
  const checkoutId = payment.checkout_id ?? input.checkoutId ?? null;
  if (!payment.checkout_id && payment.clerk_user_id.startsWith("guest:")) return "unverified";
  const confirmed = await confirmedByApi(payment, checkoutId);
  if (!confirmed) return "unverified";

  await markPayment(payment.reference, "paid", input.raw);
  if (payment.clerk_user_id.startsWith("guest:")) return "marked";
  const fullFee =
    payment.course_slug === "ai-mastery"
      ? masteryFullFee(payment.learning_type, payment.preferred_cohort ?? "", payment.currency === "USD" ? "USD" : "NGN")
      : null;
  if (fullFee !== null) {
    const paid = paidToward(
      await listPaidPaymentsForUser(payment.clerk_user_id),
      payment.course_slug,
      payment.learning_type,
      payment.preferred_cohort,
      payment.currency,
    );
    if (!lessonsOpen(paid, fullFee)) return "marked";
  }
  await grantCourseAccess(
    payment.clerk_user_id,
    payment.course_slug,
    payment.learning_type,
    payment.preferred_cohort,
  );
  return "granted";
}
