import { CourseBrowser } from "@/components/CourseBrowser";
import { getPublishedCourses } from "@/lib/catalogue";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Courses",
  description:
    "All published courses at UltimaSpark Academy. Filter by category and level, or search by name.",
  path: "/courses",
});

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const courses = await getPublishedCourses();

  return (
    <section id="catalogue" className="scroll-mt-28 space-y-4">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#2563eb]">Catalogue</p>
      <h1 className="text-3xl font-bold tracking-tight text-[#1c1c1b] sm:text-4xl">
        {category ? category : "All courses"}
      </h1>
      <p className="max-w-2xl text-base leading-relaxed text-[#555]">
        Every published course is listed here. Prices and coaches come from the course record.
      </p>
      <CourseBrowser courses={courses} showFilters initialCategory={category || "all"} />
    </section>
  );
}
