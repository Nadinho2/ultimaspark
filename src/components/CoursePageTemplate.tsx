"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { EnrollButton } from "@/components/EnrollButton";
import type { CourseEnrollmentSnapshot } from "@/lib/course-enrollment";
import { countCourseTopics, courseCohorts, courseWeekCount } from "@/lib/course-public";
import type { Course } from "@/lib/courses";

type Props = {
  course: Course;
  enrollment: CourseEnrollmentSnapshot;
};

export function CoursePageTemplate({ course, enrollment }: Props) {
  const topics = countCourseTopics(course);
  const cohorts = courseCohorts(course);
  const weeks = course.weeksDetail ?? [];
  const weekCount = courseWeekCount(course);
  const whatsappText = encodeURIComponent(
    `Hi, I have a question about the ${course.title} course.`,
  );

  return (
    <section className="py-2 sm:py-6">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <header className="space-y-4 lg:col-start-1">
          <p className="text-sm font-semibold text-spark">
            {weekCount} {weekCount === 1 ? "week" : "weeks"}
            {topics > 0 ? ` · ${topics} lessons` : ""}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            {course.title}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-text-secondary">
            {course.description}
          </p>
          <ul className="flex flex-wrap gap-2 text-sm text-text-secondary">
            <li className="rounded-full border border-border bg-surface px-3 py-1">
              Self-paced lessons
            </li>
            <li className="rounded-full border border-border bg-surface px-3 py-1">
              {cohorts.length > 0
                ? `${cohorts.length} live ${cohorts.length === 1 ? "class" : "classes"}`
                : "Live class on request"}
            </li>
          </ul>
        </header>

        <aside className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <h2 className="text-base font-semibold text-text-primary">Join this course</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Lessons open after we confirm your seat. You can ask a question
              before you commit.
            </p>
            <div className="mt-4">
              <EnrollButton
                courseSlug={course.slug}
                courseTitle={course.title}
                enrollment={enrollment}
                cohorts={cohorts}
              />
            </div>
          </div>
          <a
            href={`https://wa.me/2349126914795?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center justify-center rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-text-primary transition hover:border-spark"
          >
            Ask a question on WhatsApp
          </a>
        </aside>

        <div className="space-y-8 lg:col-start-1">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">What you will cover</h2>
            <ol className="mt-3 space-y-2">
              {weeks.map((week, index) => (
                <li key={`${week.title}-${index}`} className="flex gap-3 text-sm">
                  <span className="mt-0.5 w-14 shrink-0 font-semibold text-spark">
                    Week {index + 1}
                  </span>
                  <span>
                    <span className="font-medium text-text-primary">{week.title}</span>
                    {week.summary ? (
                      <span className="mt-0.5 block text-text-secondary">{week.summary}</span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-text-primary">Syllabus</h2>
            <Accordion className="mt-3 gap-2">
              {weeks.map((week, index) => (
                <AccordionItem key={`${week.title}-syllabus-${index}`} value={`week-${index + 1}`}>
                  <AccordionTrigger className="rounded-lg border border-border bg-surface px-4 py-3 text-left text-base font-semibold text-text-primary">
                    Week {index + 1}: {week.title}
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 pt-3">
                    <ul className="space-y-3">
                      {week.topics.map((topic) => (
                        <li key={topic.id}>
                          <p className="text-sm font-medium text-text-primary">{topic.title}</p>
                          {topic.subtopics && topic.subtopics.length > 0 ? (
                            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-text-secondary">
                              {topic.subtopics.map((subtopic) => (
                                <li key={subtopic}>{subtopic}</li>
                              ))}
                            </ul>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}
