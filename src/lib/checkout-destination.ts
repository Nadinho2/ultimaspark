import { cookies } from "next/headers";
import { payerEmail } from "@/lib/payer-email";
import { clerkClient } from "@clerk/nextjs/server";
import { randomBytes } from "crypto";
import { masteryUsdAmount } from "@/lib/ai-academy-programme";
import { masteryCharge, masteryFullFee, paidToward } from "@/lib/tuition";
import { createBachsCheckout, isBachsConfigured } from "@/lib/bachs";
import { getPublishedCourses } from "@/lib/catalogue";
import { sessionUserId } from "@/lib/current-user";
import { isLearningType, offerAmount, type LearningType } from "@/lib/learning-offers";
import { rememberPendingCheckout } from "@/lib/pending-checkout";
import {
  PaymentsUnavailableError,
  attachCheckout,
  insertPayment,
  latestPaymentForUserCourse,
  listPaidPaymentsForUser,
} from "@/lib/payments";
import { SITE_URL } from "@/lib/site";

export async function checkoutDestination(
  formData: FormData,
  programme = false,
): Promise<string> {
  const courseSlug = String(formData.get("courseSlug") ?? "").trim();
  const learningTypeRaw = String(formData.get("learningType") ?? "").trim();
  const cohort = String(formData.get("cohort") ?? "").trim();
  const learningType: LearningType = isLearningType(learningTypeRaw)
    ? learningTypeRaw
    : "self_paced";
  const currency =
    String(formData.get("currency") ?? "NGN")
      .trim()
      .toUpperCase() === "USD"
      ? "USD"
      : "NGN";
  const portionRaw = String(formData.get("portion") ?? "full").trim();
  const portion =
    portionRaw === "deposit" || portionRaw === "balance" ? portionRaw : "full";
  const userId = await sessionUserId();
  if (!/^[a-z0-9-]+$/.test(courseSlug)) return "/courses";
  const fail = (reason: string) => `/courses/${courseSlug}?checkout_error=${reason}`;
  if (!isBachsConfigured()) return fail("bachs");
  if (!userId && portion === "balance") return "/sign-in?redirect_url=/dashboard";
  const user = userId ? await (await clerkClient()).users.getUser(userId) : null;
  const email = user
    ? payerEmail(
        user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress,
      )
    : payerEmail(formData.get("email"));
  const name = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ") || email
    : String(formData.get("name") ?? "").trim();
  if (!email || !name || name.length > 120) return fail("email");

  const course = (await getPublishedCourses()).find((item) => item.slug === courseSlug);
  const masteryUsd =
    courseSlug === "ai-mastery" && currency === "USD"
      ? masteryUsdAmount(learningType, cohort)
      : null;
  if (currency === "USD" && masteryUsd === null) return fail("cohort");
  const amount =
    masteryUsd ??
    (course
      ? offerAmount({
          learningType,
          selfPacedEnabled: course.selfPacedEnabled,
          priceSelfPacedNgn: course.priceSelfPacedNgn,
          groupEnabled: course.groupEnabled,
          priceGroupNgn: course.priceGroupNgn,
          oneOnOneEnabled: course.oneOnOneEnabled,
          priceOneOnOneNgn: course.priceOneOnOneNgn,
        })
      : null);
  if (!course || amount === null) return `/courses/${courseSlug || "ai-mastery"}`;
  if (learningType === "cohort" && !course.cohorts.includes(cohort)) {
    return `/courses/${courseSlug}?checkout_error=cohort`;
  }

  const fullFee =
    courseSlug === "ai-mastery"
      ? (masteryFullFee(learningType, cohort, currency) ?? amount)
      : amount;
  const alreadyPaid = userId
    ? paidToward(
        await listPaidPaymentsForUser(userId),
        courseSlug,
        learningType,
        learningType === "cohort" ? cohort : null,
        currency,
      )
    : 0;
  const charge =
    courseSlug === "ai-mastery" &&
    masteryFullFee(learningType, cohort, currency) !== null
      ? masteryCharge(fullFee, alreadyPaid, portion)
      : fullFee;
  if (charge <= 0) return "/dashboard";

  if (user && userId) {
    const enrolled = Array.isArray(user.publicMetadata.enrolledCourses)
      ? (user.publicMetadata.enrolledCourses as string[])
      : [];
    if (enrolled.includes(courseSlug)) return "/dashboard";

    const existing = await latestPaymentForUserCourse(userId, courseSlug, learningType);
    if (
      existing?.status === "pending" &&
      existing.checkoutUrl &&
      existing.amount_ngn === charge &&
      existing.currency === currency &&
      existing.preferred_cohort === (learningType === "cohort" ? cohort : null)
    ) {
      return existing.checkoutUrl;
    }
  }

  const prefix =
    learningType === "cohort" ? "co" : learningType === "one_on_one" ? "oo" : "sp";
  const reference = `${userId ? "" : "guest_"}${prefix}_${courseSlug.slice(0, 80)}_${randomBytes(16).toString("hex")}`;
  let stored = true;
  try {
    await insertPayment({
      reference,
      clerkUserId: userId ?? "guest:" + reference,
      email,
      courseSlug,
      amountNgn: charge,
      currency,
      learningType,
      preferredCohort: learningType === "cohort" ? cohort : null,
    });
  } catch (error) {
    if (!userId) return fail("storage");
    if (!(error instanceof PaymentsUnavailableError)) throw error;
    stored = false;
  }

  const created = await createBachsCheckout({
    reference,
    amount: charge,
    currency,
    email,
    name,
    successUrl: `${SITE_URL}/checkout/success`,
    cancelUrl: programme
      ? `${SITE_URL}/programme`
      : `${SITE_URL}/courses/${courseSlug}`,
    metadata: {
      course_slug: courseSlug,
      ...(userId ? { clerk_user_id: userId } : {}),
      learning_type: learningType,
      preferred_cohort: learningType === "cohort" ? cohort : "",
      portion,
    },
  });
  if (!created.ok) {
    return `/courses/${courseSlug}?checkout_error=bachs`;
  }
  if (stored) {
    try {
      await attachCheckout(
        reference,
        created.session.checkoutId,
        created.session.checkoutUrl,
      );
    } catch (error) {
      if (!userId) return fail("storage");
      if (!(error instanceof PaymentsUnavailableError)) throw error;
      stored = false;
    }
  }
  if (!stored && userId) {
    await rememberPendingCheckout(userId, {
      reference,
      checkoutId: created.session.checkoutId,
      courseSlug,
      amount: charge,
      currency,
      learningType,
      cohort: learningType === "cohort" ? cohort : null,
      status: "pending",
    });
  }
  if (!userId) {
    (await cookies()).set("guest_checkout", reference, {
      httpOnly: true,
      sameSite: "lax",
      secure: SITE_URL.startsWith("https:"),
      maxAge: 86400,
      path: "/",
    });
  }
  return created.session.checkoutUrl;
}
