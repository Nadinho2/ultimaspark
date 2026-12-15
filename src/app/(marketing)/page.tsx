import { AcademyHome } from "@/components/academy/AcademyHome";
import { getPublishedCourses } from "@/lib/catalogue";
import { getCoaches } from "@/lib/coaches";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Courses in AI, automation, and coding",
  absoluteTitle: "UltimaSpark Academy | Courses in AI, automation, and coding",
  description:
    "UltimaSpark Academy is a course catalogue for AI, automation, and coding. Study on your own, join a live class, or work one-on-one with a coach.",
  path: "/",
});

export default async function HomePage() {
  const [courses, coaches] = await Promise.all([getPublishedCourses(), getCoaches()]);
  return <AcademyHome courses={courses} coaches={coaches} />;
}
