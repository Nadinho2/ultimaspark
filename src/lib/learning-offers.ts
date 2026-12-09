export const LEARNING_TYPES = ["self_paced", "cohort", "one_on_one"] as const;

export type LearningType = (typeof LEARNING_TYPES)[number];

export type EnrollmentKind = "subscription" | "cohort" | "one_on_one";

export function isLearningType(value: string): value is LearningType {
  return (LEARNING_TYPES as readonly string[]).includes(value);
}

/** Clerk enrollmentTypes value for a paid option. Self-paced keeps the existing "subscription" label. */
export function enrollmentKindFor(learningType: LearningType): EnrollmentKind {
  if (learningType === "cohort") return "cohort";
  if (learningType === "one_on_one") return "one_on_one";
  return "subscription";
}

export function learningTypeLabel(learningType: LearningType): string {
  if (learningType === "self_paced") return "Self-paced";
  if (learningType === "cohort") return "Group cohort";
  return "One-on-one";
}

type OfferInput = {
  learningType: LearningType;
  selfPacedEnabled: boolean;
  priceSelfPacedNgn: number | null;
  groupEnabled: boolean;
  priceGroupNgn: number | null;
  oneOnOneEnabled: boolean;
  priceOneOnOneNgn: number | null;
};

/**
 * A saved price is offered once Bachs is on. The admin switch hides it only when
 * it is explicitly off. An unset switch does not hide a price that is already saved.
 */
export function optionIsOffered(enabled: boolean | undefined, price: number | null): boolean {
  return price !== null && enabled !== false;
}

/** Price for one option. A switch that is off, or a missing price, cannot be checked out. */
export function offerAmount(input: OfferInput): number | null {
  if (input.learningType === "self_paced") {
    return input.selfPacedEnabled && input.priceSelfPacedNgn !== null ? input.priceSelfPacedNgn : null;
  }
  if (input.learningType === "cohort") {
    return input.groupEnabled && input.priceGroupNgn !== null ? input.priceGroupNgn : null;
  }
  return input.oneOnOneEnabled && input.priceOneOnOneNgn !== null ? input.priceOneOnOneNgn : null;
}

export function paidPaymentCopy(learningType: LearningType, cohort: string | null): string {
  if (learningType === "cohort") {
    const name = cohort?.trim() ? cohort.trim() : "your cohort";
    return `Payment confirmed. You are in the ${name} group. Your lessons are opening.`;
  }
  if (learningType === "one_on_one") {
    return "Payment confirmed. Your lessons are opening, and your coach will contact you to schedule sessions.";
  }
  return "Payment confirmed. Your self-paced lessons are opening. This access does not expire.";
}

export function confirmingPaymentCopy(learningType: LearningType, cohort: string | null): string {
  if (learningType === "cohort") {
    const name = cohort?.trim() ? cohort.trim() : "your chosen";
    return `Confirming your group cohort payment for ${name}. When Bachs confirms it, that cohort is saved on your account and your lessons open.`;
  }
  if (learningType === "one_on_one") {
    return "Confirming your one-on-one payment. When Bachs confirms it, your lessons open and your coach will contact you to schedule sessions.";
  }
  return "Confirming your self-paced payment. When Bachs confirms it, your lessons open. This access does not expire.";
}
