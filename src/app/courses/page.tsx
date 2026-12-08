import type { Metadata } from "next";
import { getMarketingCourses } from "@/lib/courses";
import { CourseCatalog } from "@/components/CourseCatalog";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse UltimaSpark Academy courses. Learn self-paced, or join a live class.",
};

export default async function CoursesPage() {
  const courses = await getMarketingCourses();

  return (
    <section className="py-6 sm:py-10">
      <p className="text-sm font-semibold text-spark">Catalog</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
        Courses
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary">
        Choose a course, then decide how you want to take it. Self-paced means
        the lesson library in your account. A live class means a cohort with
        sessions and recordings.
      </p>
      <div className="mt-8">
        <CourseCatalog courses={courses} />
      </div>
    </section>
  );
}
