import Link from "next/link";
import { CourseOutline } from "@/components/CourseOutline";
import { PlaceholderNote } from "@/components/PlaceholderNote";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import type { CatalogueCourse } from "@/lib/catalogue";
import type { CourseEnrollmentSnapshot } from "@/lib/course-enrollment";
import { courseEnquiryMessage, formatNaira } from "@/lib/site";

function Detail({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <p className="text-sm text-text-secondary">
      <span className="font-semibold text-text-primary">{label}: </span>
      {value}
    </p>
  );
}

export function CoursePageTemplate({
  course,
  enrollment,
}: {
  course: CatalogueCourse;
  enrollment: CourseEnrollmentSnapshot;
}) {
  const message = courseEnquiryMessage(course.title);
  const hasPrice = course.priceGroupNgn !== null || course.priceOneOnOneNgn !== null;

  return (
    <article className="space-y-10">
      <header className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div>
          <p className="text-sm font-semibold text-spark-ink">
            {[course.category, course.level].filter(Boolean).join(" · ") || "UltimaSpark Academy"}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-5xl">
            {course.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
            {course.summary}
          </p>
          <div className="mt-4 space-y-1">
            <Detail label="Coach" value={course.coach?.name ?? ""} />
            <Detail label="Duration" value={course.duration} />
            <Detail label="Format" value={course.format} />
            {!course.coach ? (
              <PlaceholderNote>No coach is saved for this course. Choose one in the admin dashboard.</PlaceholderNote>
            ) : null}
            {!course.level ? (
              <p className="text-sm text-text-secondary">Level is not set yet.</p>
            ) : null}
          </div>
        </div>
        <aside className="rounded-2xl border border-border bg-surface p-4 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-text-primary">Join this class</h2>
          {hasPrice ? (
            <ul className="mt-3 space-y-2 text-sm text-text-secondary">
              {course.priceGroupNgn !== null ? (
                <li>
                  <span className="font-semibold text-text-primary">Group: </span>
                  {formatNaira(course.priceGroupNgn)} per student
                </li>
              ) : null}
              {course.priceOneOnOneNgn !== null ? (
                <li>
                  <span className="font-semibold text-text-primary">One-on-one: </span>
                  {formatNaira(course.priceOneOnOneNgn)}
                </li>
              ) : null}
            </ul>
          ) : (
            <div className="mt-3">
              <PlaceholderNote>
                No price is saved for this course. Ask on WhatsApp. Do not guess a fee.
              </PlaceholderNote>
            </div>
          )}
          <WhatsAppButton message={message} className="mt-4 w-full">
            {hasPrice ? "Enrol on WhatsApp" : "Ask about this course"}
          </WhatsAppButton>
          {enrollment.isEnrolled ? (
            <Link
              href="/dashboard"
              className="mt-3 inline-flex w-full items-center justify-center rounded-lg border border-border px-4 py-3 text-sm font-semibold text-text-primary"
            >
              Go to your lessons
            </Link>
          ) : (
            <p className="mt-3 text-center text-sm text-text-secondary">
              Already a student?{" "}
              <Link href="/sign-in" className="font-semibold text-text-primary underline-offset-4 hover:underline">
                Sign in
              </Link>
            </p>
          )}
        </aside>
      </header>

      <section>
        <h2 className="text-2xl font-bold text-text-primary">Who it is for</h2>
        {course.audience ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
            {course.audience}
          </p>
        ) : (
          <div className="mt-3">
            <PlaceholderNote>Add who this course is for in the admin dashboard.</PlaceholderNote>
          </div>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-bold text-text-primary">What you will learn</h2>
        {course.outcomes.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {course.outcomes.map((outcome) => (
              <li key={outcome} className="flex gap-2 text-sm leading-relaxed text-text-secondary">
                <span className="font-semibold text-spark-ink" aria-hidden>
                  ✓
                </span>
                <span>{outcome}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3">
            <PlaceholderNote>Add outcomes for this course in the admin dashboard. Nothing is invented here.</PlaceholderNote>
          </div>
        )}
      </section>

      <CourseOutline
        weeks={course.weeks}
        title="Week by week"
        note="Only lessons saved on this course are listed. Empty weeks are marked for the owner."
      />

      <section id="coach">
        <h2 className="text-2xl font-bold text-text-primary">Your coach</h2>
        {course.coach ? (
          <div className="mt-4 flex flex-col gap-4 sm:flex-row">
            {course.coach.photoUrl ? (
              // Remote coach photos are stored as URLs Nadinho pastes. Next image config does not allow every host.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={course.coach.photoUrl}
                alt={`${course.coach.name}, ${course.coach.role || "coach"}`}
                className="h-40 w-40 rounded-2xl object-cover"
              />
            ) : (
              <div
                className="flex h-40 w-40 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-[#0f766e] bg-[#f0fdfa] p-3 text-center text-xs font-semibold text-[#134e4a]"
                role="img"
                aria-label={`Photo placeholder for ${course.coach.name}`}
              >
                Photo placeholder
              </div>
            )}
            <div className="space-y-2">
              <p className="text-lg font-semibold text-text-primary">{course.coach.name}</p>
              {course.coach.role ? <p className="text-sm text-spark-ink">{course.coach.role}</p> : null}
              {course.coach.bio ? (
                <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">{course.coach.bio}</p>
              ) : (
                <PlaceholderNote>
                  Bio for {course.coach.name} is not written yet. Add it in Admin → Coaches.
                </PlaceholderNote>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-3">
            <PlaceholderNote>Choose a coach for this course in the admin dashboard.</PlaceholderNote>
          </div>
        )}
      </section>

      <section id="pricing">
        <h2 className="text-2xl font-bold text-text-primary">Pricing and schedule</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {course.priceGroupNgn !== null ? (
            <article className="rounded-2xl border border-border bg-surface p-4">
              <h3 className="font-bold text-text-primary">Group</h3>
              <p className="mt-2 text-3xl font-bold">{formatNaira(course.priceGroupNgn)}</p>
              <p className="text-sm text-text-secondary">per student</p>
            </article>
          ) : null}
          {course.priceOneOnOneNgn !== null ? (
            <article className="rounded-2xl border border-border bg-surface p-4">
              <h3 className="font-bold text-text-primary">One-on-one</h3>
              <p className="mt-2 text-3xl font-bold">{formatNaira(course.priceOneOnOneNgn)}</p>
            </article>
          ) : null}
        </div>
        {!hasPrice ? (
          <div className="mt-3">
            <PlaceholderNote>Add a group price, a one-on-one price, or both. Leave a price blank if that option is not offered.</PlaceholderNote>
          </div>
        ) : null}
        <div className="mt-4 space-y-2 text-sm text-text-secondary">
          <Detail label="Format" value={course.format} />
          {course.schedule ? (
            <Detail label="Schedule" value={course.schedule} />
          ) : (
            <PlaceholderNote>Schedule is not listed yet. Add days and time in the admin dashboard, or students can ask on WhatsApp.</PlaceholderNote>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-text-primary">Questions</h2>
        {course.faq.length > 0 ? (
          <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-surface">
            {course.faq.map((item) => (
              <details key={item.q} className="px-4 py-3">
                <summary className="cursor-pointer font-semibold text-text-primary">{item.q}</summary>
                <p className="pt-2 text-sm leading-relaxed text-text-secondary">{item.a}</p>
              </details>
            ))}
          </div>
        ) : (
          <div className="mt-3">
            <PlaceholderNote>No questions are saved for this course yet.</PlaceholderNote>
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-primary px-4 py-6 text-white sm:px-6">
        <h2 className="text-2xl font-bold">Ask about {course.title}</h2>
        <p className="mt-2 max-w-xl text-sm text-white/90">
          WhatsApp opens with a message that names this course.
        </p>
        <WhatsAppButton message={message} variant="onDark" className="mt-4 w-full sm:w-auto">
          Chat on WhatsApp
        </WhatsAppButton>
      </section>
    </article>
  );
}
