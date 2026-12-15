import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { startCourseCheckout } from "@/app/actions/checkout";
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
  searchParams: Promise<{ start?: string; cohort?: string; currency?: string; portion?: string; checkout_error?: string }>;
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
  if (start && isLearningType(start) && !enrollment.isEnrolled) {
    const resume = new URLSearchParams({ start });
    if (search.cohort) resume.set("cohort", search.cohort);
    if (search.currency) resume.set("currency", search.currency);
    if (search.portion === "deposit" || search.portion === "balance") resume.set("portion", search.portion);
    const returnPath = `/courses/${course.slug}?${resume.toString()}`;
    if (!user && !userId) {
      redirect(`/sign-in?redirect_url=${encodeURIComponent(returnPath)}`);
    }
    if (isBachsConfigured()) {
      const formData = new FormData();
      formData.set("courseSlug", course.slug);
      formData.set("learningType", start);
      if (search.cohort) formData.set("cohort", search.cohort);
      if (search.currency) formData.set("currency", search.currency);
      if (search.portion === "deposit" || search.portion === "balance") formData.set("portion", search.portion);
      await startCourseCheckout(formData);
    }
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
