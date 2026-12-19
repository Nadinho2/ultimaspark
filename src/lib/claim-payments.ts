import type { User } from "@clerk/nextjs/server";
import { verifiedPayerEmails } from "@/lib/payer-email";
import {
  claimPaidGuests,
  listPaidPaymentsForUser,
  retryGuestClaim,
} from "@/lib/payments";
import { grantCourseAccess } from "@/lib/grant-course-access";
import { lessonsOpen, masteryFullFee, paidToward } from "@/lib/tuition";

export async function claimPayments(user: User) {
  const emails = verifiedPayerEmails(user.emailAddresses);
  const claimed = await claimPaidGuests(user.id, emails);
  const payments = await listPaidPaymentsForUser(user.id);
  // A failed ledger read must not strand newly transferred purchases.
  if (claimed.some((row) => !payments.some((p) => p.reference === row.reference))) {
    await Promise.all(claimed.map(retryGuestClaim));
    throw new Error("Unable to confirm the account payment history. Please reload.");
  }
  const enrolled = new Set(
    Array.isArray(user.publicMetadata.enrolledCourses)
      ? user.publicMetadata.enrolledCourses
      : [],
  );
  let changed = false;
  for (const row of claimed) {
    if (enrolled.has(row.course_slug)) continue;
    const full =
      row.course_slug === "ai-mastery"
        ? masteryFullFee(
            row.learning_type,
            row.preferred_cohort ?? "",
            row.currency === "USD" ? "USD" : "NGN",
          )
        : null;
    const paid = paidToward(
      payments,
      row.course_slug,
      row.learning_type,
      row.preferred_cohort,
      row.currency,
    );
    if (!lessonsOpen(paid, full)) continue;
    try {
      await grantCourseAccess(
        user.id,
        row.course_slug,
        row.learning_type,
        row.preferred_cohort,
      );
    } catch (error) {
      await retryGuestClaim(row);
      console.error("Could not grant guest purchase", error);
      continue;
    }
    enrolled.add(row.course_slug);
    changed = true;
  }
  return { payments, changed };
}
