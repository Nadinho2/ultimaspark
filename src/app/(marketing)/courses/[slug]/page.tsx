import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { startCourseCheckout } from "@/app/actions/checkout";
import { ProgrammeHome } from "@/components/ai-academy/ProgrammeHome";
import { CoursePageTemplate } from "@/components/CoursePageTemplate";
import { isBachsConfigured } from "@/lib/bachs";
import { getPublishedCourses, RETIRED_COURSE_SLUGS } from "@/lib/catalogue";
import { getCourseEnrollmentSnapshot } from "@/lib/course-enrollment";
import { currentUserOrNull, sessionUserId } from "@/lib/current-user";
import { isLearningType, type LearningType } from "@/lib/learning-offers";
import { latestPaymentForUserCourse } from "@/lib/payments";
import { pageMetadata } from "@/lib/site";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata(props: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await props.params;
  if (RETIRED_COURSE_SLUGS.has(slug)) redirect("/courses/ai-mastery");
  const courses = await getPublishedCourses();
  const course = courses.find((item) => item.slug === slug);
  if (!course) {
    return pageMetadata({
      title: "Course",
      description: "A course at UltimaSpark Academy.",
      path: `/courses/${slug}`,
    });
  }
  return pageMetadata({
    title: course.title,
    description: course.summary.slice(0, 160),
    path: `/courses/${course.slug}`,
  });
}

export default async function CourseSlugPage(props: {
  params: Promise<Params>;
  searchParams: Promise<{ start?: string; cohort?: string; currency?: string; checkout_error?: string }>;
}) {
  const { slug } = await props.params;
  if (RETIRED_COURSE_SLUGS.has(slug)) redirect("/courses/ai-mastery");
  const search = await props.searchParams;
  const courses = await getPublishedCourses();
  const course = courses.find((item) => item.slug === slug);
  if (!course) notFound();

  const userId = await sessionUserId();
  const user = await currentUserOrNull();
  const enrollment = getCourseEnrollmentSnapshot(user, course.slug);
  if (userId) enrollment.isSignedIn = true;
  const pendingTypes: LearningType[] = [];
  const signedInId = user?.id ?? userId;
  if (signedInId) {
    for (const learningType of ["self_paced", "cohort", "one_on_one"] as const) {
      const payment = await latestPaymentForUserCourse(signedInId, course.slug, learningType);
      if (payment?.status === "pending" && payment.checkout_id) pendingTypes.push(learningType);
    }
  }

  const start = search.start === "1" ? "self_paced" : search.start;
  if (start && isLearningType(start) && (user || userId) && !enrollment.isEnrolled && isBachsConfigured()) {
    const formData = new FormData();
    formData.set("courseSlug", course.slug);
    formData.set("learningType", start);
    if (search.cohort) formData.set("cohort", search.cohort);
    if (search.currency) formData.set("currency", search.currency);
    await startCourseCheckout(formData);
  }

  if (slug === "ai-mastery") {
    const checkoutMessage =
      search.checkout_error === "bachs"
        ? "Payment did not start. Try that fee again."
        : search.checkout_error === "email"
          ? "Your account has no email address, so payment cannot start."
          : search.checkout_error === "cohort"
            ? "That class option could not be opened. Choose the fee again."
            : null;
    return (
      <div className="space-y-4">
        {checkoutMessage ? (
          <p className="rounded-lg border border-[#e2e0db] bg-[#f1f2f8] px-4 py-3 text-sm text-[#1c1c1b]">{checkoutMessage}</p>
        ) : null}
        {enrollment.isEnrolled ? (
          <p className="rounded-lg border border-[#e2e0db] bg-white px-4 py-3 text-sm">
            You already have this programme.{" "}
            <a href="/dashboard" className="font-semibold text-[#007755] underline-offset-4 hover:underline">
              Go to your lessons
            </a>
          </p>
        ) : null}
        <ProgrammeHome
          displayClass="font-sans tracking-tight"
          bachsReady={isBachsConfigured()}
          signedIn={Boolean(userId)}
          selfPacedNgn={course.selfPacedEnabled ? course.priceSelfPacedNgn : null}
          cohortNgn={course.groupEnabled ? course.priceGroupNgn : null}
          cohortName={course.cohorts[0] ?? "Feb 2027"}
        />
      </div>
    );
  }

  return (
    <CoursePageTemplate
      course={course}
      enrollment={enrollment}
      bachsReady={isBachsConfigured()}
      pendingTypes={pendingTypes}
      checkoutError={search.checkout_error ?? null}
    />
  );
}
