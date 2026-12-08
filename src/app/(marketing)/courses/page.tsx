import { CourseBrowser } from "@/components/CourseBrowser";
import { getPublishedCourses } from "@/lib/catalogue";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Courses",
  description:
    "All published courses at UltimaSpark Academy. Filter by category and level, or search by name.",
  path: "/courses",
});

export default async function CoursesPage() {
  const courses = await getPublishedCourses();

  return (
    <section className="space-y-4">
      <p className="text-sm font-semibold text-spark-ink">Catalogue</p>
      <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">All courses</h1>
      <p className="max-w-2xl text-base leading-relaxed text-text-secondary">
        Every published course is listed here. Prices and coaches come from the course record.
      </p>
      <CourseBrowser courses={courses} showFilters />
    </section>
  );
}
