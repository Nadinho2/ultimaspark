import Link from "next/link";
import type { Course } from "@/lib/courses";
import { countCourseTopics, courseCohorts, courseWeekCount } from "@/lib/course-public";

export function CourseCatalog({ courses }: { courses: Course[] }) {
  if (courses.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-surface px-5 py-8 text-sm text-text-secondary">
        Courses are being prepared. Check back soon, or create an account and we
        will email you when a class opens.
      </p>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {courses.map((course) => {
        const topics = countCourseTopics(course);
        const weeks = courseWeekCount(course);
        const liveClasses = courseCohorts(course).length;

        return (
          <article
            key={course.slug}
            className="flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-sm"
          >
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                Self-paced
              </span>
              <span className="rounded-full bg-spark/10 px-2.5 py-1 text-xs font-medium text-spark">
                {liveClasses > 0
                  ? `${liveClasses} live ${liveClasses === 1 ? "class" : "classes"}`
                  : "Live class on request"}
              </span>
            </div>
            <h2 className="mt-4 text-xl font-semibold text-text-primary">
              {course.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              {course.description}
            </p>
            <p className="mt-4 text-sm text-text-secondary">
              {weeks} weeks
              {topics > 0 ? ` · ${topics} lessons` : ""}
            </p>
            <div className="mt-5">
              <Link
                href={`/courses/${course.slug}`}
                className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
              >
                View course
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
