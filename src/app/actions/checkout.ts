"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { createBachsCheckout } from "@/lib/bachs";
import { getPublishedCourses } from "@/lib/catalogue";
import { PaymentsUnavailableError, attachCheckout, insertPayment, latestPaymentForUserCourse } from "@/lib/payments";
import { SITE_URL } from "@/lib/site";

export async function startSelfPacedCheckout(formData: FormData) {
  const courseSlug = String(formData.get("courseSlug") ?? "").trim();
  const { userId } = await auth();
  const returnPath = `/courses/${courseSlug}?start=1`;
  if (!userId) {
    redirect(`/sign-in?redirect_url=${encodeURIComponent(returnPath)}`);
  }

  const course = (await getPublishedCourses()).find((item) => item.slug === courseSlug);
  if (!course?.selfPacedEnabled || course.priceSelfPacedNgn === null) {
    redirect(`/courses/${courseSlug}`);
  }

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const enrolled = Array.isArray(user.publicMetadata.enrolledCourses)
    ? (user.publicMetadata.enrolledCourses as string[])
    : [];
  if (enrolled.includes(courseSlug)) redirect("/dashboard");

  const existing = await latestPaymentForUserCourse(userId, courseSlug);
  if (existing?.status === "pending" && existing.checkoutUrl) {
    redirect(existing.checkoutUrl);
  }

  const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses?.[0]?.emailAddress ?? "";
  if (!email) redirect(`/courses/${courseSlug}?checkout_error=email`);

  const reference = `sp_${courseSlug}_${randomBytes(6).toString("hex")}`.slice(0, 128);
  try {
    await insertPayment({
      reference,
      clerkUserId: userId,
      email,
      courseSlug,
      amountNgn: course.priceSelfPacedNgn,
    });
  } catch (error) {
    if (error instanceof PaymentsUnavailableError) {
      redirect(`/courses/${courseSlug}?checkout_error=storage`);
    }
    throw error;
  }

  const created = await createBachsCheckout({
    reference,
    amountNgn: course.priceSelfPacedNgn,
    email,
    name: [user.firstName, user.lastName].filter(Boolean).join(" ") || email,
    successUrl: `${SITE_URL}/checkout/success`,
    cancelUrl: `${SITE_URL}/courses/${courseSlug}`,
    metadata: { course_slug: courseSlug, clerk_user_id: userId },
  });
  if (!created.ok) {
    redirect(`/courses/${courseSlug}?checkout_error=bachs`);
  }
  await attachCheckout(reference, created.session.checkoutId, created.session.checkoutUrl);
  redirect(created.session.checkoutUrl);
}
