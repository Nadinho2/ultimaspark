import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoursePageTemplate } from "@/components/CoursePageTemplate";
import { getCourseEnrollmentSnapshot } from "@/lib/course-enrollment";
import { publicLead } from "@/lib/course-outline";
import { courseForPublicMarketingPage, getCourses } from "@/lib/courses";
import { currentUserOrNull } from "@/lib/current-user";
import { pageMetadata } from "@/lib/site";

type Params = { slug: string };

export async function generateMetadata(props: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await props.params;
  const courses = await getCourses();
  const course = courses.find((item) => item.slug === slug);
  if (!course) {
    return pageMetadata({
      title: "Course",
      description: "Course at UltimaSpark Academy.",
      path: `/courses/${slug}`,
    });
  }
  const lead = publicLead(course);
  return pageMetadata({
    title: course.title,
    description: lead.summary.slice(0, 160),
    path: `/courses/${course.slug}`,
  });
}

export default async function CourseSlugPage(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  const courses = await getCourses();
  const course = courses.find((item) => item.slug === slug);
  if (!course) notFound();

  const user = await currentUserOrNull();
  const enrollment = getCourseEnrollmentSnapshot(user, course.slug);

  return <CoursePageTemplate course={courseForPublicMarketingPage(course)} enrollment={enrollment} />;
}
