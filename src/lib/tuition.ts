import type { LearningType } from "@/lib/learning-offers";
import type { PaymentRow } from "@/lib/payments";

export type TuitionCurrency = "NGN" | "USD";

/** Full mastery fee for one plan. Other courses are not split into instalments. */
export function masteryFullFee(
  learningType: LearningType,
  cohort: string,
  currency: TuitionCurrency,
): number | null {
  if (learningType === "cohort" && cohort === "Feb 2027" && currency === "NGN") return 200_000;
  if (learningType === "cohort" && cohort === "Feb 2027" && currency === "USD") return 200;
  if (learningType === "cohort" && cohort === "Executive" && currency === "USD") return 300;
  if (learningType === "one_on_one" && currency === "USD") return 700;
  return null;
}

export function firstInstalment(full: number) {
  return Math.round(full / 2);
}

/** Amount to send to Bachs. A deposit is only offered before any payment in that currency. */
export function masteryCharge(fullFee: number, alreadyPaid: number, portion: string) {
  if (portion === "deposit" && alreadyPaid <= 0) return firstInstalment(fullFee);
  if (alreadyPaid > 0) return Math.max(fullFee - alreadyPaid, 0);
  return fullFee;
}

/** Lessons open when the recorded payments reach the full fee. A deposit alone does not. */
export function lessonsOpen(paid: number, fullFee: number | null) {
  return fullFee === null || paid >= fullFee;
}

export function paidToward(
  payments: PaymentRow[],
  courseSlug: string,
  learningType: LearningType,
  cohort: string | null,
  currency: string,
) {
  return payments
    .filter(
      (payment) =>
        payment.status === "paid" &&
        payment.course_slug === courseSlug &&
        payment.learning_type === learningType &&
        (payment.preferred_cohort ?? "") === (cohort ?? "") &&
        payment.currency === currency,
    )
    .reduce((sum, payment) => sum + Number(payment.amount_ngn), 0);
}

export function formatTuition(amount: number, currency: string) {
  if (currency === "USD") return `US$${amount.toLocaleString("en-US")}`;
  return `₦${amount.toLocaleString("en-NG")}`;
}
