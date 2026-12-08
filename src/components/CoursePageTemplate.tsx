import Link from "next/link";
import { PlaceholderNote } from "@/components/PlaceholderNote";
import { PricingCards } from "@/components/PricingCards";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import type { CourseEnrollmentSnapshot } from "@/lib/course-enrollment";
import { outlineWeeks, publicLead } from "@/lib/course-outline";
import type { Course } from "@/lib/courses";
import { courseWhatsAppMessage, PRICES } from "@/lib/site";

type Props = {
  course: Course;
  enrollment: CourseEnrollmentSnapshot;
};

export function CoursePageTemplate({ course, enrollment }: Props) {
  const lead = publicLead(course);
  const weeks = outlineWeeks(course);
  const message = courseWhatsAppMessage(course);
  const isVibe = course.slug === "vibe-coding";
  const savedDescription = course.description?.trim() ?? "";

  return (
    <article className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <header className="space-y-3 lg:col-start-1">
        <p className="text-sm font-semibold text-spark-ink">{lead.eyebrow}</p>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          {course.title}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-text-secondary">{lead.summary}</p>
        {isVibe ? (
          <p className="text-sm font-semibold text-text-primary">
            {PRICES.group.label} group · {PRICES.oneOnOne.label} one-on-one
          </p>
        ) : (
          <p className="text-sm text-text-secondary">
            New to coding? The beginner class is{" "}
            <Link href="/courses/vibe-coding" className="font-semibold text-primary hover:text-spark-ink">
              Vibe Coding
            </Link>
            .
          </p>
        )}
      </header>

      <aside className="space-y-3 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-3 lg:row-start-1">
        {isVibe ? (
          <PricingCards
            stacked
            heading="Enrol in Vibe Coding"
            intro="Pick the group or one-on-one. Each button opens WhatsApp with a message for that option."
          />
        ) : (
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <h2 className="text-lg font-bold text-text-primary">Ask about this class</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              This is the {course.title} class. The WhatsApp message names this course, not Vibe Coding.
            </p>
            <WhatsAppButton message={message} className="mt-4 w-full">
              {course.slug === "n8n" ? "Ask about n8n on WhatsApp" : "Ask on WhatsApp"}
            </WhatsAppButton>
          </div>
        )}

        {enrollment.isEnrolled ? (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
            <p className="text-sm font-semibold text-text-primary">You are enrolled in {course.title}.</p>
            <Link
              href="/dashboard"
              className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white"
            >
              Go to your lessons
            </Link>
          </div>
        ) : enrollment.isPendingApproval ? (
          <p className="rounded-xl border border-border bg-surface p-4 text-sm text-text-secondary">
            A seat request for {course.title} is already pending. You can still message WhatsApp if you need the payment steps.
          </p>
        ) : (
          <p className="text-center text-sm text-text-secondary">
            Already a student?{" "}
            <Link href="/sign-in" className="font-semibold text-text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        )}
      </aside>

      <div className="space-y-8 lg:col-start-1">
        {lead.outcomes.length > 0 ? (
          <section>
            <h2 className="text-lg font-bold text-text-primary">What you will be able to do</h2>
            <ul className="mt-3 space-y-2">
              {lead.outcomes.map((outcome) => (
                <li key={outcome} className="flex gap-2 text-sm leading-relaxed text-text-secondary">
                  <span className="mt-0.5 font-semibold text-spark-ink" aria-hidden>
                    ✓
                  </span>
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {isVibe ? (
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-text-primary">What you need</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-text-secondary">
              <li>A phone or a laptop, WhatsApp, and internet. Mobile data is fine — say so when you message.</li>
              <li>No previous coding class.</li>
            </ul>
            <PlaceholderNote>
              Add the next group days and time, and whether class is in person in Imo State, online, or both.
            </PlaceholderNote>
            {savedDescription ? (
              <PlaceholderNote>
                The description saved on this course is still: {savedDescription} Replace it in the course admin if that is not how you describe the class.
              </PlaceholderNote>
            ) : (
              <PlaceholderNote>
                This course has no description saved. Add a plain-English sentence in the course admin.
              </PlaceholderNote>
            )}
          </section>
        ) : null}

        <section>
          <h2 className="text-lg font-bold text-text-primary">Class outline</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">{lead.syllabusNote}</p>
          <ol className="mt-4 space-y-3">
            {weeks.map((week) => {
              if (week.status === "empty") {
                return (
                  <li key={week.index}>
                    <h3 className="text-sm font-semibold text-text-primary">Week {week.index}</h3>
                    <div className="mt-2">
                      <PlaceholderNote>
                        Week {week.index} has no lessons in the course record. Add a plain-English title and the real lessons in the course admin. This page will not invent them.
                      </PlaceholderNote>
                    </div>
                  </li>
                );
              }

              return (
                <li key={week.index} className="rounded-xl border border-border bg-surface px-4 py-3">
                  <h3 className="text-sm font-semibold text-text-primary">
                    Week {week.index}
                    {week.status === "ready" ? `: ${week.title}` : ""}
                  </h3>
                  {week.status === "placeholder-title" ? (
                    <div className="mt-2">
                      <PlaceholderNote>
                        This week is still titled “{week.title}”. Rename it in plain English. The lessons below are already saved — nothing new was added.
                      </PlaceholderNote>
                    </div>
                  ) : null}
                  {week.summary && week.summary.toLowerCase() !== week.title.toLowerCase() ? (
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">{week.summary}</p>
                  ) : null}
                  <ul className="mt-2 space-y-2">
                    {week.topics.map((topic) => (
                      <li key={topic.id}>
                        <p className="text-sm font-medium text-text-primary">{topic.title}</p>
                        {topic.subtopics.length > 0 ? (
                          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-text-secondary">
                            {topic.subtopics.map((subtopic, subIndex) => (
                              <li key={`${topic.id}-${subIndex}`}>{subtopic}</li>
                            ))}
                          </ul>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </article>
  );
}
