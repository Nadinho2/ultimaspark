import Link from "next/link";
import { CourseOutline } from "@/components/CourseOutline";
import { PlaceholderNote } from "@/components/PlaceholderNote";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import type { CatalogueCourse } from "@/lib/catalogue";
import type { CourseEnrollmentSnapshot } from "@/lib/course-enrollment";
import { startSelfPacedCheckout } from "@/app/actions/checkout";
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
  bachsReady,
  paymentPending,
}: {
  course: CatalogueCourse;
  enrollment: CourseEnrollmentSnapshot;
  bachsReady: boolean;
  paymentPending: boolean;
}) {
  const message = courseEnquiryMessage(course.title);
  const hasPrice = course.priceGroupNgn !== null || course.priceOneOnOneNgn !== null;
  const showSelfPaced = course.selfPacedEnabled && course.priceSelfPacedNgn !== null && bachsReady;
  const returnPath = `/courses/${course.slug}?start=1`;

  return (
    <article className="space-y-10">
      <header>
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
      </header>

      {enrollment.isEnrolled ? (
        <div className="rounded-2xl border border-primary/30 bg-surface p-4 sm:max-w-md">
          <p className="text-sm font-semibold text-text-primary">You already have this course.</p>
          <Link href="/dashboard" className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white">
            Go to your lessons
          </Link>
        </div>
      ) : (
        <div className={`grid gap-4 ${showSelfPaced ? "md:grid-cols-2" : ""}`}>
          {showSelfPaced && course.priceSelfPacedNgn !== null ? (
            <div className="rounded-2xl border-2 border-primary bg-surface p-4">
              <h2 className="text-lg font-bold text-text-primary">Self-paced</h2>
              <p className="mt-1 text-sm text-text-secondary">Lessons open as soon as payment is confirmed. Access does not expire.</p>
              <p className="mt-3 text-3xl font-bold text-text-primary">{formatNaira(course.priceSelfPacedNgn)}</p>
              {paymentPending ? (
                <p className="mt-3 rounded-lg border border-dashed border-[#0f766e] bg-[#f0fdfa] px-3 py-2 text-sm text-[#134e4a]">
                  Payment pending. If you already paid, it can take a moment to open your lessons.
                </p>
              ) : enrollment.isSignedIn ? (
                <form action={startSelfPacedCheckout} className="mt-3">
                  <input type="hidden" name="courseSlug" value={course.slug} />
                  <button type="submit" className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white">
                    Start now
                  </button>
                </form>
              ) : (
                <div className="mt-3 space-y-2">
                  <Link
                    href={`/sign-in?redirect_url=${encodeURIComponent(returnPath)}`}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white"
                  >
                    Start now
                  </Link>
                  <p className="text-center text-sm text-text-secondary">
                    New here?{" "}
                    <Link href={`/sign-up?redirect_url=${encodeURIComponent(returnPath)}`} className="font-semibold text-text-primary underline-offset-4 hover:underline">
                      Create an account
                    </Link>
                  </p>
                </div>
              )}
              <div className="mt-3">
                <PlaceholderNote>
                  Refund policy placeholder. Nadinho: replace this with the real refund rules before taking payments.
                </PlaceholderNote>
              </div>
            </div>
          ) : null}
          <div className="rounded-2xl border border-border bg-surface p-4">
            <h2 className="text-lg font-bold text-text-primary">Live class</h2>
            <p className="mt-1 text-sm text-text-secondary">Learn with the coach. Price and dates are confirmed on WhatsApp.</p>
            {hasPrice ? (
              <ul className="mt-3 space-y-1 text-sm text-text-secondary">
                {course.priceGroupNgn !== null ? <li>Group: {formatNaira(course.priceGroupNgn)}</li> : null}
                {course.priceOneOnOneNgn !== null ? <li>One-on-one: {formatNaira(course.priceOneOnOneNgn)}</li> : null}
              </ul>
            ) : (
              <p className="mt-3 text-sm font-semibold text-text-primary">Ask for price</p>
            )}
            <WhatsAppButton message={message} className="mt-3 w-full">
              Chat on WhatsApp
            </WhatsAppButton>
          </div>
        </div>
      )}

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
