import Link from "next/link";
import { startCourseCheckout } from "@/app/actions/checkout";
import { CourseOutline } from "@/components/CourseOutline";
import { PlaceholderNote } from "@/components/PlaceholderNote";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import type { CatalogueCourse } from "@/lib/catalogue";
import type { CourseEnrollmentSnapshot } from "@/lib/course-enrollment";
import type { LearningType } from "@/lib/learning-offers";
import { PLANS, programmeWhatsApp } from "@/lib/ai-academy-programme";
import { firstInstalment, formatTuition, masteryFullFee } from "@/lib/tuition";
import { courseEnquiryMessage, formatNaira, whatsappHref } from "@/lib/site";

function Detail({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <p className="text-sm text-text-secondary">
      <span className="font-semibold text-text-primary">{label}: </span>
      {value}
    </p>
  );
}

function Agreement() {
  return (
    <p className="mt-2 text-xs leading-relaxed text-text-secondary">
      By paying you agree to our{" "}
      <Link href="/terms" className="font-semibold text-text-primary underline-offset-4 hover:underline">
        Terms
      </Link>{" "}
      and{" "}
      <Link href="/refund-policy" className="font-semibold text-text-primary underline-offset-4 hover:underline">
        Refund Policy
      </Link>
      .
    </p>
  );
}

const CHECKOUT_ERRORS: Record<string, string> = {
  bachs: "Payment did not start. Try that fee again, or ask on WhatsApp.",
  storage: "Payment could not be saved. Try again in a moment.",
  email: "Your account has no email address, so payment cannot start.",
  cohort: "That class option could not be opened. Choose the fee again.",
};

function masteryCheckout(planId: string, currency: "NGN" | "USD"): { learningType: LearningType; cohort: string } {
  if (planId === "vip") return { learningType: "one_on_one", cohort: "" };
  if (planId === "executive") return { learningType: "cohort", cohort: "Executive" };
  return { learningType: "cohort", cohort: "Feb 2027" };
}

export function CoursePageTemplate({
  course,
  enrollment,
  bachsReady,
  pendingTypes,
  checkoutError,
}: {
  course: CatalogueCourse;
  enrollment: CourseEnrollmentSnapshot;
  bachsReady: boolean;
  pendingTypes: LearningType[];
  checkoutError?: string | null;
}) {
  const message = courseEnquiryMessage(course.title);
  const mastery = course.slug === "ai-mastery";
  const checkoutMessage = checkoutError ? CHECKOUT_ERRORS[checkoutError] ?? "Payment did not start. Try again." : null;
  const offers: { type: LearningType; title: string; body: string; price: number; button: string }[] = [];
  if (bachsReady && course.selfPacedEnabled && course.priceSelfPacedNgn !== null) {
    offers.push({
      type: "self_paced",
      title: "Self-paced",
      body: "Lessons open as soon as payment is confirmed. Access does not expire.",
      price: course.priceSelfPacedNgn,
      button: "Start now",
    });
  }
  if (bachsReady && course.groupEnabled && course.priceGroupNgn !== null) {
    offers.push({
      type: "cohort",
      title: "Group cohort",
      body: "Live class with other learners. Pick a cohort, then pay.",
      price: course.priceGroupNgn,
      button: "Pay and enrol",
    });
  }
  if (bachsReady && course.oneOnOneEnabled && course.priceOneOnOneNgn !== null) {
    offers.push({
      type: "one_on_one",
      title: "One-on-one",
      body: "The same lessons, plus sessions your coach schedules with you.",
      price: course.priceOneOnOneNgn,
      button: "Pay and enrol",
    });
  }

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
          {mastery ? null : <p className="mt-4 text-3xl font-bold text-[#007755]">{course.startingPriceLabel}</p>}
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

      {checkoutMessage ? (
        <p className="rounded-lg border border-[#e2e0db] bg-[#f1f2f8] px-4 py-3 text-sm text-[#1c1c1b]">{checkoutMessage}</p>
      ) : null}

      {enrollment.isEnrolled ? (
        <div className="rounded-2xl border border-primary/30 bg-surface p-4 sm:max-w-md">
          <p className="text-sm font-semibold text-text-primary">You already have this course.</p>
          <Link href="/dashboard" className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white">
            Go to your lessons
          </Link>
        </div>
      ) : mastery ? (
        <div className="space-y-3">
          <p className="text-sm text-[#555]">
            These fees are paid on this website.{" "}
            <Link href="/programme" className="font-semibold text-[#007755] underline-offset-4 hover:underline">
              See the programme
            </Link>{" "}
            if you want the full sales page first.
          </p>
        <div className="grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => {
            return (
              <article key={plan.id} className="flex flex-col rounded-lg border border-[#e2e0db] bg-white p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">{plan.kicker}</p>
                <h2 className="mt-2 text-xl font-bold text-[#1c1c1b]">{plan.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#555]">{plan.body}</p>
                <p className="mt-3 text-2xl font-extrabold text-[#007755]">{plan.price}</p>
                {plan.regular ? <p className="mt-1 text-xs text-[#555]">{plan.regular}</p> : null}
                <div className="mt-4 space-y-2">
                  {plan.payments.map((payment) => {
                    const pay = masteryCheckout(plan.id, payment.currency === "USD" ? "USD" : "NGN");
                    return (
                      <form key={payment.currency} action={startCourseCheckout}>
                        <input type="hidden" name="courseSlug" value={course.slug} />
                        <input type="hidden" name="learningType" value={pay.learningType} />
                        <input type="hidden" name="cohort" value={pay.cohort} />
                        <input type="hidden" name="currency" value={payment.currency} />
                        <input type="hidden" name="portion" value="full" />
                        <button
                          type="submit"
                          className="inline-flex w-full items-center justify-center rounded-lg bg-[#007755] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#034535]"
                        >
                          {enrollment.isSignedIn ? `Pay ${payment.amount} in full` : `Sign in to pay ${payment.amount} in full`}
                        </button>
                      </form>
                    );
                  })}
                  {plan.payments.map((payment) => {
                    const currency = payment.currency === "USD" ? "USD" : "NGN";
                    const pay = masteryCheckout(plan.id, currency);
                    const full = masteryFullFee(pay.learningType, pay.cohort, currency);
                    const half = full === null ? payment.amount : formatTuition(firstInstalment(full), currency);
                    return (
                      <form key={`${payment.currency}-deposit`} action={startCourseCheckout}>
                        <input type="hidden" name="courseSlug" value={course.slug} />
                        <input type="hidden" name="learningType" value={pay.learningType} />
                        <input type="hidden" name="cohort" value={pay.cohort} />
                        <input type="hidden" name="currency" value={payment.currency} />
                        <input type="hidden" name="portion" value="deposit" />
                        <button
                          type="submit"
                          className="inline-flex w-full items-center justify-center rounded-lg border border-[#007755] bg-white px-4 py-3 text-sm font-semibold text-[#007755] transition hover:bg-[#f3fbf7]"
                        >
                          {enrollment.isSignedIn ? `Pay first half ${half}` : `Sign in to pay first half ${half}`}
                        </button>
                      </form>
                    );
                  })}
                </div>
                <a
                  href={programmeWhatsApp(plan.instalment)}
                  className="mt-3 text-sm font-semibold text-[#007755] underline-offset-4 hover:underline"
                >
                  Ask about instalments
                </a>
                <p className="mt-3 text-xs leading-5 text-[#555]">{plan.deposit}</p>
                <Agreement />
              </article>
            );
          })}
        </div>
        </div>
      ) : offers.length > 0 ? (
        <div className="space-y-3">
          <div className={`grid gap-4 ${offers.length > 1 ? "md:grid-cols-2" : ""} ${offers.length > 2 ? "xl:grid-cols-3" : ""}`}>
            {offers.map((offer) => {
              const pending = pendingTypes.includes(offer.type);
              const needsCohort = offer.type === "cohort";
              const canPickCohort = !needsCohort || course.cohorts.length > 0;
              return (
                <div key={offer.type} className="rounded-lg border border-[#e2e0db] bg-white p-4">
                  <h2 className="text-lg font-bold text-text-primary">{offer.title}</h2>
                  <p className="mt-1 text-sm text-text-secondary">{offer.body}</p>
                  <p className="mt-3 text-3xl font-bold text-[#007755]">{formatNaira(offer.price)}</p>
                  {pending ? (
                    <p className="mt-3 rounded-lg border border-dashed border-[#0f766e] bg-[#f0fdfa] px-3 py-2 text-sm text-[#134e4a]">
                      Payment pending. If you already paid, it can take a moment to open your lessons.
                    </p>
                  ) : canPickCohort ? (
                    <form action={startCourseCheckout} className="mt-3 space-y-2">
                      <input type="hidden" name="courseSlug" value={course.slug} />
                      <input type="hidden" name="learningType" value={offer.type} />
                      {needsCohort ? (
                        <label className="block text-sm text-text-primary">
                          Cohort
                          <select name="cohort" required className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-2">
                            <option value="">Choose a cohort</option>
                            {course.cohorts.map((id) => (
                              <option key={id} value={id}>
                                {id}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : null}
                      <button type="submit" className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white">
                        {offer.button}
                      </button>
                      {enrollment.isSignedIn ? null : (
                        <p className="text-center text-sm text-text-secondary">
                          New here?{" "}
                          <Link href={`/sign-up?redirect_url=${encodeURIComponent(`/courses/${course.slug}`)}`} className="font-semibold text-text-primary underline-offset-4 hover:underline">
                            Create an account
                          </Link>
                          . If you already have one, payment will ask you to sign in.
                        </p>
                      )}
                      <Agreement />
                    </form>
                  ) : (
                    <p className="mt-3 text-sm text-text-secondary">Cohort dates are not listed yet. Ask on WhatsApp.</p>
                  )}
                  <p className="mt-3 text-sm">
                    <Link href="/refund-policy" className="font-semibold text-text-primary underline-offset-4 hover:underline">
                      Refund policy
                    </Link>
                  </p>
                </div>
              );
            })}
          </div>
          <p className="text-sm text-text-secondary">
            <a href={whatsappHref(message)} className="font-semibold text-text-primary underline-offset-4 hover:underline">
              Questions? Chat on WhatsApp
            </a>
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-4 sm:max-w-md">
          <h2 className="text-lg font-bold text-text-primary">Join this class</h2>
          <p className="mt-1 text-sm text-text-secondary">
            {enrollment.isSignedIn
              ? "You're signed in. This course does not have an online price yet, so ask on WhatsApp."
              : "Online payment is not open for this course yet. Ask on WhatsApp."}
          </p>
          <WhatsAppButton message={message} className="mt-3 w-full">
            Chat on WhatsApp
          </WhatsAppButton>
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
          {mastery ? (
            PLANS.map((plan) => (
              <article key={plan.id} className="rounded-lg border border-[#e2e0db] bg-white p-4">
                <h3 className="font-bold text-text-primary">{plan.title}</h3>
                <p className="mt-2 text-2xl font-bold text-[#007755]">{plan.price}</p>
              </article>
            ))
          ) : null}
          {!mastery && course.priceSelfPacedNgn !== null ? (
            <article className="rounded-2xl border border-border bg-surface p-4">
              <h3 className="font-bold text-text-primary">Self-paced</h3>
              <p className="mt-2 text-3xl font-bold">{formatNaira(course.priceSelfPacedNgn)}</p>
            </article>
          ) : null}
          {!mastery && course.priceGroupNgn !== null ? (
            <article className="rounded-2xl border border-border bg-surface p-4">
              <h3 className="font-bold text-text-primary">Group</h3>
              <p className="mt-2 text-3xl font-bold">{formatNaira(course.priceGroupNgn)}</p>
              <p className="text-sm text-text-secondary">per student</p>
            </article>
          ) : null}
          {!mastery && course.priceOneOnOneNgn !== null ? (
            <article className="rounded-2xl border border-border bg-surface p-4">
              <h3 className="font-bold text-text-primary">One-on-one</h3>
              <p className="mt-2 text-3xl font-bold">{formatNaira(course.priceOneOnOneNgn)}</p>
            </article>
          ) : null}
        </div>
        {!mastery && course.priceGroupNgn === null && course.priceOneOnOneNgn === null && course.priceSelfPacedNgn === null ? (
          <div className="mt-3">
            <PlaceholderNote>Add a group price, a one-on-one price, or both. Leave a price blank if that option is not offered.</PlaceholderNote>
          </div>
        ) : null}
        <div className="mt-4 space-y-2 text-sm text-text-secondary">
          <Detail label="Format" value={course.format} />
          {course.schedule ? (
            <Detail label="Schedule" value={course.schedule} />
          ) : (
            <p className="text-sm text-text-secondary">Days and time are not listed yet. Ask on WhatsApp.</p>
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
