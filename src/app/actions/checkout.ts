"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { masteryUsdAmount } from "@/lib/ai-academy-programme";
import { createBachsCheckout } from "@/lib/bachs";
import { getPublishedCourses } from "@/lib/catalogue";
import { isLearningType, offerAmount, type LearningType } from "@/lib/learning-offers";
import { rememberPendingCheckout } from "@/lib/pending-checkout";
import { PaymentsUnavailableError, attachCheckout, insertPayment, latestPaymentForUserCourse } from "@/lib/payments";
import { SITE_URL } from "@/lib/site";

export async function startCourseCheckout(formData: FormData) {
  const courseSlug = String(formData.get("courseSlug") ?? "").trim();
  const learningTypeRaw = String(formData.get("learningType") ?? "").trim();
  const cohort = String(formData.get("cohort") ?? "").trim();
  const learningType: LearningType = isLearningType(learningTypeRaw) ? learningTypeRaw : "self_paced";
  const currency = String(formData.get("currency") ?? "NGN").trim().toUpperCase() === "USD" ? "USD" : "NGN";
  const { userId } = await auth();
  const resume = new URLSearchParams({ start: learningType });
  if (cohort) resume.set("cohort", cohort);
  if (currency === "USD") resume.set("currency", "USD");
  const returnPath = `/courses/${courseSlug}?${resume.toString()}`;
  if (!userId) {
    redirect(`/sign-in?redirect_url=${encodeURIComponent(returnPath)}`);
  }

  const course = (await getPublishedCourses()).find((item) => item.slug === courseSlug);
  const masteryUsd = courseSlug === "ai-mastery" && currency === "USD" ? masteryUsdAmount(learningType, cohort) : null;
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
  if (!course || amount === null) redirect(courseSlug === "ai-mastery" ? "/" : `/courses/${courseSlug}`);
  if (learningType === "cohort" && !course.cohorts.includes(cohort)) {
    redirect(courseSlug === "ai-mastery" ? "/?checkout_error=cohort" : `/courses/${courseSlug}?checkout_error=cohort`);
  }

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const enrolled = Array.isArray(user.publicMetadata.enrolledCourses)
    ? (user.publicMetadata.enrolledCourses as string[])
    : [];
  if (enrolled.includes(courseSlug)) redirect("/dashboard");

  const existing = await latestPaymentForUserCourse(userId, courseSlug, learningType);
  if (
    existing?.status === "pending" &&
    existing.checkoutUrl &&
    existing.amount_ngn === amount &&
    existing.currency === currency
  ) {
    redirect(existing.checkoutUrl);
  }

  const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses?.[0]?.emailAddress ?? "";
  if (!email) redirect(`/courses/${courseSlug}?checkout_error=email`);

  const prefix = learningType === "cohort" ? "co" : learningType === "one_on_one" ? "oo" : "sp";
  const reference = `${prefix}_${courseSlug}_${randomBytes(6).toString("hex")}`.slice(0, 128);
  let stored = true;
  try {
    await insertPayment({
      reference,
      clerkUserId: userId,
      email,
      courseSlug,
      amountNgn: amount,
      currency,
      learningType,
      preferredCohort: learningType === "cohort" ? cohort : null,
    });
  } catch (error) {
    if (!(error instanceof PaymentsUnavailableError)) throw error;
    stored = false;
  }

  const created = await createBachsCheckout({
    reference,
    amount,
    currency,
    email,
    name: [user.firstName, user.lastName].filter(Boolean).join(" ") || email,
    successUrl: `${SITE_URL}/checkout/success`,
    cancelUrl: courseSlug === "ai-mastery" ? `${SITE_URL}/` : `${SITE_URL}/courses/${courseSlug}`,
    metadata: {
      course_slug: courseSlug,
      clerk_user_id: userId,
      learning_type: learningType,
      preferred_cohort: learningType === "cohort" ? cohort : "",
    },
  });
  if (!created.ok) {
    redirect(`/courses/${courseSlug}?checkout_error=bachs`);
  }
  if (stored) {
    try {
      await attachCheckout(reference, created.session.checkoutId, created.session.checkoutUrl);
    } catch (error) {
      if (!(error instanceof PaymentsUnavailableError)) throw error;
      stored = false;
    }
  }
  if (!stored) {
    await rememberPendingCheckout(userId, {
      reference,
      checkoutId: created.session.checkoutId,
      courseSlug,
      amount,
      currency,
      learningType,
      cohort: learningType === "cohort" ? cohort : null,
      status: "pending",
    });
  }
  redirect(created.session.checkoutUrl);
}
