import Link from "next/link";
import type { CatalogueCourse } from "@/lib/catalogue";

const COVERS: Record<string, string> = {
  AI: "from-[#1d4ed8] to-[#1e3a8a]",
  Automation: "from-[#0f766e] to-[#134e4a]",
  Coding: "from-[#ea580c] to-[#9a3412]",
};

export function lessonCount(course: CatalogueCourse) {
  return course.weeks.reduce((sum, week) => sum + week.topics.length, 0);
}

function coverClass(category: string) {
  return COVERS[category] ?? "from-[#2563eb] to-[#1e3a8a]";
}

export function CourseCard({ course }: { course: CatalogueCourse }) {
  const lessons = lessonCount(course);
  const badge = course.level || course.category;
  const priceIsSet = course.startingPriceLabel !== "Ask for price";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-[#e2e0db] bg-white">
      <div className={`relative h-36 bg-gradient-to-br ${coverClass(course.category)}`}>
        {course.coverImageUrl ? (
          // Coach-supplied cover URLs are not limited to one image host.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={course.coverImageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <p className="absolute bottom-3 left-3 text-sm font-semibold text-white/90">{course.category || "Course"}</p>
        )}
        {badge ? (
          <span className="absolute left-3 top-3 rounded bg-[#00b1a9] px-2 py-1 text-[11px] font-semibold text-white">
            {badge}
          </span>
        ) : null}
        {course.oneOnOneEnabled && !course.groupEnabled ? (
          <span className="absolute right-3 top-3 rounded bg-[#ed0014] px-2 py-1 text-[11px] font-semibold text-white">
            Private 1-1
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <p className={`text-sm font-semibold ${priceIsSet ? "text-[#fa7500]" : "text-[#555]"}`}>{course.startingPriceLabel}</p>
        <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-snug text-[#1c1c1b]">
          <Link href={`/courses/${course.slug}`} className="hover:text-[#2563eb]">
            {course.title}
          </Link>
        </h3>
        <ul className="mt-3 space-y-1 text-sm text-[#555]">
          <li>{course.duration || `${course.weekCount} weeks`}</li>
          <li>{lessons > 0 ? `${lessons} ${lessons === 1 ? "lesson" : "lessons"}` : "Lessons on the course page"}</li>
          <li>{course.coach?.name || "Coach to be confirmed"}</li>
        </ul>
        <Link
          href={`/courses/${course.slug}`}
          className="mt-auto inline-flex w-full items-center justify-center rounded-lg bg-[#2563eb] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
        >
          View course
        </Link>
      </div>
    </article>
  );
}
