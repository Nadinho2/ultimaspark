import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { startSelfPacedCheckout } from "@/app/actions/checkout";
import { CoursePageTemplate } from "@/components/CoursePageTemplate";
import { isBachsConfigured } from "@/lib/bachs";
import { getPublishedCourses } from "@/lib/catalogue";
import { getCourseEnrollmentSnapshot } from "@/lib/course-enrollment";
import { currentUserOrNull } from "@/lib/current-user";
import { latestPaymentForUserCourse } from "@/lib/payments";
import { pageMetadata } from "@/lib/site";

type Params = { slug: string };

export async function generateMetadata(props: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await props.params;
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
  searchParams: Promise<{ start?: string }>;
}) {
  const { slug } = await props.params;
  const search = await props.searchParams;
  const courses = await getPublishedCourses();
  const course = courses.find((item) => item.slug === slug);
  if (!course) notFound();

  const user = await currentUserOrNull();
  const enrollment = getCourseEnrollmentSnapshot(user, course.slug);
  const payment = user ? await latestPaymentForUserCourse(user.id, course.slug) : null;

  if (search.start === "1" && user && !enrollment.isEnrolled && isBachsConfigured() && course.selfPacedEnabled) {
    const formData = new FormData();
    formData.set("courseSlug", course.slug);
    await startSelfPacedCheckout(formData);
  }

  return (
    <CoursePageTemplate
      course={course}
      enrollment={enrollment}
      bachsReady={isBachsConfigured()}
      paymentPending={payment?.status === "pending" && Boolean(payment.checkout_id)}
    />
  );
}
