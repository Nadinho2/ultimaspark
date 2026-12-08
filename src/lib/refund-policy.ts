// Default refund rules for Nadinho to review before taking payments.
// Change this file, then update the "Last updated" date on the refund page.

export const REFUND_POLICY = {
  lastUpdated: "8 December 2026",
  selfPaced: "Full refund within 7 days of purchase if no more than week 1 has been completed.",
  cohort: "Full refund if requested before the cohort starts. No refund after the second class.",
  oneOnOne: "Refund for unused sessions.",
  method: "Refunds go back via the original payment method through Bachs, within 14 business days.",
} as const;
