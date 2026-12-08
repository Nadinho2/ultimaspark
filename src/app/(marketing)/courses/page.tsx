import { getMarketingCourses } from "@/lib/courses";
import { CourseCatalog } from "@/components/CourseCatalog";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Courses",
  description:
    "UltimaSpark Academy courses. Beginners start with Vibe Coding: group cohort ₦50,000 or one-on-one ₦350,000, enrolment on WhatsApp.",
  path: "/courses",
});

export default async function CoursesPage() {
  const courses = await getMarketingCourses();

  return (
    <section className="space-y-4">
      <p className="text-sm font-semibold text-spark-ink">Courses</p>
      <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
        Start with Vibe Coding
      </h1>
      <p className="max-w-2xl text-base leading-relaxed text-text-secondary">
        The beginner class is Vibe Coding. You enrol on WhatsApp, not through a subscription form. Other classes are listed for people who already know what they want.
      </p>
      <CourseCatalog courses={courses} />
    </section>
  );
}
