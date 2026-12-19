import Link from "next/link";
import { claimPayments } from "@/lib/claim-payments";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { userHasAdminRole } from "@/lib/admin-role";
import { normalizeEnrolledCourseSlugs } from "@/lib/course-enrollment";
import { redirect } from "next/navigation";
import { differenceInCalendarDays } from "date-fns";
import { Progress, ProgressIndicator } from "@/components/ui/progress";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Lock } from "lucide-react";
import { CertificateDownloadButton } from "@/components/CertificateDownloadButton";
import { getCourses } from "@/lib/courses";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { TopicCompleteButton } from "@/components/TopicCompleteButton";
import { TopicQuiz } from "@/components/TopicQuiz";
import { TopicNotes } from "@/components/TopicNotes";
import {
  resolveTopicQuizContent,
  topicQuizStorageKey,
} from "@/lib/topic-quiz-shared";
import {
  topicNoteKey,
  topicVideoNoteKey,
} from "@/lib/topic-notes-keys";
import { startCourseCheckout } from "@/app/actions/checkout";
import { type PaymentRow } from "@/lib/payments";
import { listPaidPendingCheckouts } from "@/lib/pending-checkout";
import { formatTuition, masteryFullFee, paidToward } from "@/lib/tuition";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const client = await clerkClient();
  const account = await client.users.getUser(userId);
  const { payments: paidPayments, changed } = await claimPayments(account);
  const user = changed ? await client.users.getUser(userId) : account;

  const displayName = user.firstName || user.username || "there";

  const enrolledCourses = normalizeEnrolledCourseSlugs(
    user.publicMetadata.enrolledCourses,
  );

  const progress =
    (user.publicMetadata.progress as
      | Record<
          string,
          {
            completedWeeks?: number[];
            completedTopics?: string[];
            quizzes?: Record<string, { passed: boolean; score?: number }>;
            topicNotes?: Record<string, string>;
          }
        >
      | undefined) ?? {};

  const enrollmentDates =
    (user.publicMetadata.enrollmentDates as
      | Record<string, string>
      | undefined) ?? {};

  const enrollmentTypes =
    (user.publicMetadata.enrollmentTypes as
      | Record<string, "subscription" | "cohort" | "one_on_one">
      | undefined) ?? {};
  const cohortAssignments =
    (user.publicMetadata.cohortAssignments as Record<string, string> | undefined) ?? {};

  const liveSessionVideos =
    (user.publicMetadata.liveSessionVideos as
      | Record<
          string,
          Record<string, Record<string, string[] | Record<string, string[]>>>
        >
      | undefined) ?? {};

  const claimedCertificates =
    (user.publicMetadata.claimedCertificates as string[] | undefined) ?? [];

  const isAdmin = userHasAdminRole(user);

  const clerkPaid = paidPayments.length > 0 ? [] : await listPaidPendingCheckouts(userId);
  const ledger: PaymentRow[] = paidPayments.length > 0
    ? paidPayments
    : clerkPaid.map((item) => ({
        id: item.reference,
        reference: item.reference,
        provider: "bachs",
        checkout_id: item.checkoutId,
        clerk_user_id: userId,
        email: null,
        course_slug: item.courseSlug,
        amount_ngn: item.amount,
        currency: item.currency,
        status: "paid",
        learning_type: item.learningType,
        preferred_cohort: item.cohort,
        created_at: "",
        paid_at: null,
        checkoutUrl: null,
      }));
  const balanceKeys = new Set<string>();
  const openBalances = ledger.flatMap((payment) => {
    const cohort = payment.preferred_cohort ?? "";
    const key = `${payment.course_slug}|${payment.learning_type}|${cohort}|${payment.currency}`;
    if (balanceKeys.has(key) || enrolledCourses.includes(payment.course_slug)) return [];
    balanceKeys.add(key);
    const full = payment.course_slug === "ai-mastery"
      ? masteryFullFee(payment.learning_type, cohort, payment.currency === "USD" ? "USD" : "NGN")
      : null;
    if (!full) return [];
    const paid = paidToward(ledger, payment.course_slug, payment.learning_type, payment.preferred_cohort, payment.currency);
    if (paid <= 0 || paid >= full) return [];
    return [{
      courseSlug: payment.course_slug,
      learningType: payment.learning_type,
      cohort,
      currency: payment.currency,
      paid,
      remaining: full - paid,
    }];
  });

  const allCourses = await getCourses();

  // Learner dashboard always reflects Clerk enrollments only (including for admins).
  // Full catalog management lives under /admin.
  const baseCourseConfigs = allCourses.filter((c) =>
    enrolledCourses.includes(c.slug),
  );

  const hasAnyCourses = baseCourseConfigs.length > 0;

  const subscriptionCourses = baseCourseConfigs.filter((c) => {
    const kind = enrollmentTypes[c.slug] ?? "subscription";
    return kind === "subscription" || kind === "one_on_one";
  });
  const cohortCourses = baseCourseConfigs.filter(
    (c) => enrollmentTypes[c.slug] === "cohort",
  );

  const isWeekUnlocked = (
    courseSlug: string,
    week: number,
    courseWeeks: { topics?: { id: string }[] }[] = [],
  ) => {
    if (isAdmin) return true;
    if (week === 1) return true;

    const completedTopicIds = progress[courseSlug]?.completedTopics ?? [];
    const prevWeek = courseWeeks[week - 2];
    const prevWeekTopics = prevWeek?.topics ?? [];
    const prevTopicsComplete =
      prevWeekTopics.length > 0 &&
      prevWeekTopics.every((t) => completedTopicIds.includes(t.id));
    if (prevTopicsComplete) return true;

    const enrolledAtIso = enrollmentDates[courseSlug];
    if (!enrolledAtIso) return false;
    const enrolledAt = new Date(enrolledAtIso);
    const daysSince = differenceInCalendarDays(new Date(), enrolledAt);
    const requiredDays = (week - 1) * 7;
    return daysSince >= requiredDays;
  };

  return (
    <section className="text-[#1c1c1b]">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#007755]">Your learning</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#1c1c1b] sm:text-5xl">
            Welcome back, {displayName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#555555] sm:text-base">
            Your courses, progress, and live recordings are here. Self-taught lessons stay open. A live cohort also shows that cohort’s classes.
          </p>
        </header>

        {openBalances.length > 0 ? (
          <section className="mb-8 space-y-3">
            {openBalances.map((balance) => (
              <div key={`${balance.courseSlug}-${balance.cohort}-${balance.currency}`} className="rounded-lg border border-[#e2e0db] bg-white p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">Instalment</p>
                <h2 className="mt-2 text-xl font-extrabold text-[#1c1c1b]">
                  {balance.cohort || "One-on-one"} · {balance.currency}
                </h2>
                <p className="mt-2 text-sm text-[#555]">
                  You have paid {formatTuition(balance.paid, balance.currency)}. Pay {formatTuition(balance.remaining, balance.currency)} to open the lessons.
                </p>
                <form action={startCourseCheckout} className="mt-4">
                  <input type="hidden" name="courseSlug" value={balance.courseSlug} />
                  <input type="hidden" name="learningType" value={balance.learningType} />
                  <input type="hidden" name="cohort" value={balance.cohort} />
                  <input type="hidden" name="currency" value={balance.currency} />
                  <input type="hidden" name="portion" value="balance" />
                  <button type="submit" className="inline-flex rounded-lg bg-[#007755] px-4 py-3 text-sm font-semibold text-white hover:bg-[#034535]">
                    Pay the remaining {formatTuition(balance.remaining, balance.currency)}
                  </button>
                </form>
              </div>
            ))}
          </section>
        ) : null}

        {hasAnyCourses && (
          <section className="mb-8">
            <Card className="rounded-lg border border-[#e2e0db] bg-white">
              <CardHeader>
                <CardTitle className="text-[#1c1c1b]">Progress Overview</CardTitle>
                <CardDescription className="text-text-secondary">
                  Snapshot of your progress across enrolled courses.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {baseCourseConfigs.map((course) => {
                  const courseProgress = progress[course.slug];
                  const completedTopics =
                    courseProgress?.completedTopics?.length ?? 0;
                  const totalTopics =
                    course.weeksDetail?.reduce(
                      (sum, w) => sum + (w.topics?.length ?? 0),
                      0,
                    ) ?? 0;
                  const percent =
                    totalTopics > 0
                      ? Math.min(
                          100,
                          Math.round((completedTopics / totalTopics) * 100),
                        )
                      : 0;
                  const completedWeeks =
                    courseProgress?.completedWeeks?.length ?? 0;

                  return (
                    <div key={course.slug}>
                      <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
                        <span>{course.title}</span>
                        <span>{percent}% complete</span>
                      </div>
                      <Progress value={percent} className="bg-bg/60">
                        <ProgressIndicator className="bg-growth" />
                      </Progress>
                      <p className="mt-1 text-[11px] text-text-secondary">
                        Weeks completed: {completedWeeks}/{course.weeks}
                      </p>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </section>
        )}

        <div className="grid gap-8 lg:grid-cols-[2fr,1fr]">
          <section className="space-y-6">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1c1c1b]">My courses</h2>

            {!hasAnyCourses ? (
              <p className="mt-2 text-sm text-text-secondary sm:text-base">
                No courses enrolled yet. <Link href="/courses" className="font-medium text-primary hover:text-spark-ink">Browse courses</Link> to get started.
              </p>
            ) : (
              <>
                {subscriptionCourses.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#007755]">
                      Self-taught lessons
                    </h3>
                    {subscriptionCourses.map((course) => {
                      const courseProgress = progress[course.slug];
                      const completedTopics =
                        courseProgress?.completedTopics?.length ?? 0;
                      const totalTopics =
                        course.weeksDetail?.reduce(
                          (sum, w) => sum + (w.topics?.length ?? 0),
                          0,
                        ) ?? 0;
                      const percent =
                        totalTopics > 0
                          ? Math.min(
                              100,
                              Math.round((completedTopics / totalTopics) * 100),
                            )
                          : 0;
                      const hasClaimed = claimedCertificates.includes(course.slug);
                      const weeks = course.weeksDetail ?? [];

                      return (
                        <div
                          key={`subscription-${course.slug}`}
                          className="rounded-lg border border-[#e2e0db] bg-white p-6"
                        >
                          <h4 className="text-xl font-extrabold tracking-tight text-[#1c1c1b]">
                            {course.title}
                          </h4>
                          {enrollmentTypes[course.slug] === "one_on_one" ? (
                            <p className="mt-2 text-sm text-text-secondary">
                              These are the same lessons as the self-paced course. Your coach will contact you to schedule your sessions.
                            </p>
                          ) : null}
                          <div className="mt-2 space-y-1">
                            <p className="text-xs font-medium uppercase tracking-wide text-growth">
                              Progress: {percent}% complete
                            </p>
                            <Progress value={percent} className="bg-bg/60">
                              <ProgressIndicator className="bg-growth" />
                            </Progress>
                            {percent >= 100 && !hasClaimed && (
                              <CertificateDownloadButton
                                userName={displayName}
                                courseName={course.title}
                                courseSlug={course.slug as unknown as string}
                              />
                            )}
                          </div>

                          <Accordion className="mt-4 space-y-2">
                            {weeks.map((week, weekIndex) => {
                              const weekNumber = weekIndex + 1;
                              const unlocked = isWeekUnlocked(
                                course.slug,
                                weekNumber,
                                weeks,
                              );
                              const topics = week.topics ?? [];

                              return (
                                <AccordionItem
                                  key={`${course.slug}-sub-week-${weekNumber}`}
                                  value={`${course.slug}-sub-week-${weekNumber}`}
                                >
                                  <AccordionTrigger className="text-left text-sm font-semibold text-primary">
                                    Week {weekNumber}: {week.title}
                                  </AccordionTrigger>
                                  <AccordionContent className="space-y-3">
                                    {!unlocked ? (
                                      <div className="space-y-2 rounded-lg border border-dashed border-[#e2e0db] bg-[#f1f2f8] p-4 text-xs text-text-secondary">
                                        <p className="flex items-center gap-2 font-medium text-text-primary">
                                          <Lock className="h-4 w-4 text-text-secondary" />
                                          <span>Week {weekNumber} is locked</span>
                                        </p>
                                        <p>
                                          Complete previous topics or wait for drip unlock to access this week.
                                        </p>
                                      </div>
                                    ) : (
                                      topics.map((topic) => (
                                        <div
                                          key={topic.id}
                                          className="rounded-lg border border-[#e2e0db] bg-white p-4"
                                        >
                                          <div className="flex items-center justify-between gap-3">
                                            <p className="text-sm font-medium text-text-primary">
                                              {topic.title}
                                            </p>
                                            <TopicCompleteButton
                                              courseSlug={course.slug}
                                              itemId={topic.id}
                                              type="topic"
                                            />
                                          </div>

                                          {topic.videoId ? (
                                            <>
                                              <div className="mt-3 aspect-video overflow-hidden rounded-lg border border-[#e2e0db]">
                                                <iframe
                                                  width="100%"
                                                  height="100%"
                                                  src={`https://www.youtube.com/embed/${topic.videoId}?rel=0`}
                                                  title={`${course.title} - ${topic.title}`}
                                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                  allowFullScreen
                                                  className="h-full w-full"
                                                />
                                              </div>
                                              {course.topicInstructorNotes?.[topic.id] ? (
                                                <div className="mt-3 rounded-lg border border-[#007755]/25 bg-[#f1f2f8] p-3">
                                                  <p className="text-xs font-semibold uppercase tracking-wide text-spark-ink">
                                                    From your instructor
                                                  </p>
                                                  <p className="mt-2 whitespace-pre-wrap text-sm text-text-primary">
                                                    {course.topicInstructorNotes[topic.id]}
                                                  </p>
                                                </div>
                                              ) : null}
                                              <TopicNotes
                                                courseSlug={course.slug}
                                                noteKey={topicNoteKey(topic.id)}
                                                initialNote={
                                                  courseProgress?.topicNotes?.[
                                                    topicNoteKey(topic.id)
                                                  ] ?? ""
                                                }
                                              />
                                            </>
                                          ) : (
                                            <p className="mt-3 rounded-md border border-dashed border-[#e2e0db] bg-[#f1f2f8] px-3 py-2 text-xs text-text-secondary">
                                              Video coming soon for this topic.
                                            </p>
                                          )}
                                          <TopicQuiz
                                            courseSlug={course.slug}
                                            topicId={topic.id}
                                            content={resolveTopicQuizContent(
                                              topic,
                                            )}
                                            passed={
                                              courseProgress?.quizzes?.[
                                                topicQuizStorageKey(topic.id)
                                              ]?.passed ?? false
                                            }
                                          />
                                        </div>
                                      ))
                                    )}
                                  </AccordionContent>
                                </AccordionItem>
                              );
                            })}
                          </Accordion>
                        </div>
                      );
                    })}
                  </div>
                )}

                {cohortCourses.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#007755]">
                      Live cohort
                    </h3>
                    {cohortCourses.map((course) => {
                      const courseProgress = progress[course.slug];
                      const completedTopics =
                        courseProgress?.completedTopics?.length ?? 0;
                      const totalTopics =
                        course.weeksDetail?.reduce(
                          (sum, w) => sum + (w.topics?.length ?? 0),
                          0,
                        ) ?? 0;
                      const percent =
                        totalTopics > 0
                          ? Math.min(
                              100,
                              Math.round((completedTopics / totalTopics) * 100),
                            )
                          : 0;
                      const weeks = course.weeksDetail ?? [];
                      const courseCohortsFromCourse = course.cohortLiveVideos ?? {};
                      const courseCohortsFromUser = liveSessionVideos[course.slug] ?? {};
                      const courseCohorts =
                        Object.keys(courseCohortsFromCourse).length > 0
                          ? courseCohortsFromCourse
                          : courseCohortsFromUser;
                      const availableCohortIds = Object.keys(courseCohorts);
                      const assignedCohortId =
                        cohortAssignments[course.slug] ??
                        (availableCohortIds.length === 1
                          ? availableCohortIds[0]
                          : isAdmin
                            ? availableCohortIds[0]
                            : undefined);
                      const liveByWeek = assignedCohortId
                        ? (courseCohorts[assignedCohortId] ?? {})
                        : {};

                      return (
                        <div
                          key={`cohort-${course.slug}`}
                          className="rounded-lg border border-[#e2e0db] bg-white p-6"
                        >
                          <h4 className="text-xl font-extrabold tracking-tight text-[#1c1c1b]">
                            {course.title}
                            {cohortAssignments[course.slug] ? ` · ${cohortAssignments[course.slug]}` : ""}
                          </h4>
                          <div className="mt-2 space-y-1">
                            <p className="text-xs font-medium uppercase tracking-wide text-growth">
                              Progress: {percent}% complete
                            </p>
                            <Progress value={percent} className="bg-bg/60">
                              <ProgressIndicator className="bg-growth" />
                            </Progress>
                          </div>

                          <Accordion className="mt-4 space-y-2">
                            {weeks.map((week, weekIndex) => {
                              const weekNumber = weekIndex + 1;
                              const weekKey = `week-${weekNumber}`;
                              const unlocked = isWeekUnlocked(
                                course.slug,
                                weekNumber,
                                weeks,
                              );
                              const topics = week.topics ?? [];
                              const weekBucket = liveByWeek[weekKey];
                              const weekVideosByTopic: Record<string, string[]> = Array.isArray(
                                weekBucket,
                              )
                                ? { __general__: weekBucket }
                                : (weekBucket ?? {});

                              return (
                                <AccordionItem
                                  key={`${course.slug}-cohort-week-${weekNumber}`}
                                  value={`${course.slug}-cohort-week-${weekNumber}`}
                                >
                                  <AccordionTrigger className="text-left text-sm font-semibold text-primary">
                                    Week {weekNumber}: {week.title}
                                  </AccordionTrigger>
                                  <AccordionContent className="space-y-3">
                                    {!unlocked ? (
                                      <div className="space-y-2 rounded-lg border border-dashed border-[#e2e0db] bg-[#f1f2f8] p-4 text-xs text-text-secondary">
                                        <p className="flex items-center gap-2 font-medium text-text-primary">
                                          <Lock className="h-4 w-4 text-text-secondary" />
                                          <span>Week {weekNumber} is locked</span>
                                        </p>
                                        <p>
                                          Complete previous topics or wait for drip unlock to access this week.
                                        </p>
                                      </div>
                                    ) : (
                                      <>
                                        {!assignedCohortId ? (
                                          <p className="rounded-md border border-dashed border-[#e2e0db] bg-[#f1f2f8] px-3 py-2 text-xs text-text-secondary">
                                            Waiting for cohort assignment. Your admin needs to assign you to a cohort for this course.
                                          </p>
                                        ) : (
                                          <div className="space-y-3">
                                            {topics.map((topic) => {
                                              const topicVideos = weekVideosByTopic[topic.id] ?? [];
                                              return (
                                                <div
                                                  key={`${course.slug}-${weekKey}-${topic.id}-cohort-card`}
                                                  className="rounded-lg border border-[#e2e0db] bg-white p-4"
                                                >
                                                  <div className="flex items-center justify-between gap-3">
                                                    <p className="text-sm font-medium text-text-primary">
                                                      {topic.title}
                                                    </p>
                                                    <TopicCompleteButton
                                                      courseSlug={course.slug}
                                                      itemId={topic.id}
                                                      type="topic"
                                                    />
                                                  </div>

                                                  {course.topicInstructorNotes?.[topic.id] ? (
                                                    <div className="mt-3 rounded-lg border border-[#007755]/25 bg-[#f1f2f8] p-3">
                                                      <p className="text-xs font-semibold uppercase tracking-wide text-spark-ink">
                                                        From your instructor
                                                      </p>
                                                      <p className="mt-2 whitespace-pre-wrap text-sm text-text-primary">
                                                        {course.topicInstructorNotes[topic.id]}
                                                      </p>
                                                    </div>
                                                  ) : null}
                                                  {topicVideos.length > 0 ? (
                                                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                                      {topicVideos.map((videoId, idx) => {
                                                        const nk = topicVideoNoteKey(
                                                          topic.id,
                                                          videoId,
                                                        );
                                                        return (
                                                        <div
                                                          key={`${course.slug}-${weekKey}-${topic.id}-${videoId}-${idx}`}
                                                          className="space-y-1"
                                                        >
                                                          <p className="text-xs font-medium text-text-secondary">
                                                            Live session video {idx + 1}
                                                          </p>
                                                          <div className="aspect-video overflow-hidden rounded-lg border border-[#e2e0db]">
                                                            <iframe
                                                              width="100%"
                                                              height="100%"
                                                              src={`https://www.youtube.com/embed/${videoId}?rel=0`}
                                                              title={`${course.title} ${weekKey} ${topic.title} live ${idx + 1}`}
                                                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                              allowFullScreen
                                                              className="h-full w-full"
                                                            />
                                                          </div>
                                                          <TopicNotes
                                                            courseSlug={course.slug}
                                                            noteKey={nk}
                                                            initialNote={
                                                              courseProgress?.topicNotes?.[nk] ??
                                                              ""
                                                            }
                                                          />
                                                        </div>
                                                        );
                                                      })}
                                                    </div>
                                                  ) : (
                                                    <p className="mt-3 rounded-md border border-dashed border-[#e2e0db] bg-[#f1f2f8] px-3 py-2 text-xs text-text-secondary">
                                                      Live session video will appear here after the class.
                                                    </p>
                                                  )}
                                                  <TopicQuiz
                                                    courseSlug={course.slug}
                                                    topicId={topic.id}
                                                    content={resolveTopicQuizContent(
                                                      topic,
                                                    )}
                                                    passed={
                                                      courseProgress?.quizzes?.[
                                                        topicQuizStorageKey(
                                                          topic.id,
                                                        )
                                                      ]?.passed ?? false
                                                    }
                                                  />
                                                </div>
                                              );
                                            })}
                                          </div>
                                        )}
                                      </>
                                    )}
                                  </AccordionContent>
                                </AccordionItem>
                              );
                            })}
                          </Accordion>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>

          <aside className="space-y-4">
            <div className="rounded-lg border border-[#e2e0db] bg-white p-6">
              <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#007755]">
                Quick links
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[#555555]">
                <li>
                  <a
                    href="/user"
                    className="transition-colors hover:text-spark-ink"
                  >
                    Update Profile
                  </a>
                </li>
                <li>
                  <a
                    href="/settings"
                    className="transition-colors hover:text-spark-ink"
                  >
                    Settings
                  </a>
                </li>
                <li>
                  <Link
                    href="/courses"
                    className="transition-colors hover:text-spark-ink"
                  >
                    Browse Courses
                  </Link>
                </li>
              </ul>
            </div>

            {!hasAnyCourses && (
              <div className="rounded-lg border border-[#e2e0db] bg-white p-6 text-sm text-[#555555]">
                <p className="font-medium text-text-primary">
                  No active enrollments yet
                </p>
                <p className="mt-2">
                  Get started by exploring our courses and cohorts.
                </p>
                <Link
                  href="/courses"
                  className="mt-3 inline-flex items-center justify-center rounded-lg bg-[#007755] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#034535]"
                >
                  Browse Courses
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
