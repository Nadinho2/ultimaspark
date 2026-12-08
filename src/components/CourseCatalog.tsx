import Link from "next/link";
import type { Course } from "@/lib/courses";
import { outlineWeeks, publicLead } from "@/lib/course-outline";
import { coachForCourse, PRICES } from "@/lib/site";

export function CourseCatalog({ courses }: { courses: Course[] }) {
  if (courses.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-sm text-text-secondary">
        Courses are being prepared. Message the academy on WhatsApp and we will tell you when a class opens.
      </p>
    );
  }

  const rank = (slug: string) => (slug === "vibe-coding" ? 0 : slug === "n8n" ? 1 : 2);
  const ordered = [...courses].sort((a, b) => rank(a.slug) - rank(b.slug) || a.title.localeCompare(b.title));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {ordered.map((course) => {
        const lead = publicLead(course);
        const weeks = outlineWeeks(course);
        const written = weeks.filter((week) => week.status !== "empty").length;
        const empty = weeks.length - written;
        const isVibe = course.slug === "vibe-coding";
        const isN8n = course.slug === "n8n";
        const coach = coachForCourse(course.slug);

        return (
          <article
            key={course.slug}
            className="flex flex-col rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5"
          >
            <p className="text-sm font-semibold text-spark-ink">{lead.eyebrow}</p>
            <h2 className="mt-2 text-xl font-semibold text-text-primary">{course.title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">{lead.summary}</p>
            <p className="mt-3 text-sm text-text-secondary">Coach: {coach.name}</p>
            <p className="mt-1 text-sm text-text-secondary">
              {isVibe
                ? `${PRICES.group.label} group · ${PRICES.oneOnOne.label} one-on-one`
                : isN8n
                  ? "Price not published yet"
                  : `${written} written ${written === 1 ? "week" : "weeks"}${empty > 0 ? ` · ${empty} still empty` : ""}`}
            </p>
            <div className="mt-4">
              <Link
                href={isVibe ? "/courses/vibe-coding" : isN8n ? "/n8n-automation" : `/courses/${course.slug}`}
                className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
              >
                {isVibe ? "See the class" : isN8n ? "See the n8n class" : "View course"}
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
