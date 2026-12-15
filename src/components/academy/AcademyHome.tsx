import Link from "next/link";
import { BookOpen, Clock3, LayoutGrid, Users } from "lucide-react";
import { CourseCard, lessonCount } from "@/components/academy/CourseCard";
import type { CatalogueCourse } from "@/lib/catalogue";
import type { Coach } from "@/lib/coaches";

export function AcademyHome({ courses, coaches }: { courses: CatalogueCourse[]; coaches: Coach[] }) {
  const teachingCoaches = coaches.filter((coach) => courses.some((course) => course.coach?.id === coach.id));
  const categories = [...new Set(courses.map((course) => course.category).filter(Boolean))];
  const weeks = courses.reduce((sum, course) => sum + course.weekCount, 0);
  const lessons = courses.reduce((sum, course) => sum + lessonCount(course), 0);
  const preview = courses.slice(0, 8);

  const paths = [
    {
      title: "Self-taught",
      kicker: "On your own",
      body: "Work through the lessons yourself, on your own schedule.",
      matches: courses.filter((course) => course.selfPacedEnabled),
      badge: "",
    },
    {
      title: "Live class",
      kicker: "With a cohort",
      body: "Join other learners for the live version of a course.",
      matches: courses.filter((course) => course.groupEnabled),
      badge: "",
    },
    {
      title: "Private 1-1",
      kicker: "With your coach",
      body: "The same course, with sessions your coach schedules with you.",
      matches: courses.filter((course) => course.oneOnOneEnabled),
      badge: "Private 1-1",
    },
  ];

  const reasons = [
    {
      icon: Clock3,
      title: "Three ways to study",
      body: "Take a course on your own, in a live class, or one-on-one. The course page shows which options are open.",
    },
    {
      icon: Users,
      title: "A coach on the course",
      body: "Each course names who teaches it, so you know who you are learning from before you pay.",
    },
    {
      icon: LayoutGrid,
      title: "Lessons in one dashboard",
      body: "After you enrol, weeks, notes, and quizzes are in your account. You do not hunt for them on WhatsApp.",
    },
    {
      icon: BookOpen,
      title: "Work you can show",
      body: "The courses here are for building something: a website, an automation, or an agent that handles a real job.",
    },
  ];

  const featured = courses.find((course) => course.slug === "ai-mastery") ?? courses[0];
  const weekTitles = (featured?.weeks ?? []).filter((week) => week.title).slice(0, 4).map((week) => week.title);
  const featuredLessons = featured ? lessonCount(featured) : lessons;

  return (
    <div className="bg-white text-[#1c1c1b]">
      <section className="relative overflow-hidden bg-white">
        <svg
          className="pointer-events-none absolute inset-x-0 top-0 h-[68%] w-full"
          viewBox="0 0 1440 640"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden
        >
          {[160, 250, 340, 430, 520, 610].map((radius) => (
            <circle key={radius} cx="720" cy="700" r={radius} fill="none" stroke="#ececec" strokeWidth="1.25" />
          ))}
        </svg>
        <div className="relative mx-auto max-w-6xl px-4 pb-4 pt-14 text-center md:px-6 md:pt-20">
          <h1 className="mx-auto max-w-5xl text-4xl font-extrabold leading-[1.12] tracking-tight text-[#1c1c1b] md:text-[46px] md:leading-[1.1]">
            <span className="block">Build websites, adverts, and agents</span>
            <span className="mt-1 block text-[#007755]">in one 11-week programme</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-7 text-[#5c5c5c]">
            {featured
              ? `${featured.title} is taught by ${featured.coach?.name ?? "Chibz Chibueze"}. Study on your own, join the live class, or book private sessions.`
              : "Study on your own, join the live class, or book private sessions."}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={featured ? `/courses/${featured.slug}` : "/courses"}
              className="inline-flex items-center justify-center rounded-xl bg-[#007755] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#034535]"
            >
              Start the course
            </Link>
            <Link
              href="/#paths"
              className="inline-flex items-center justify-center rounded-xl border border-[#007755] bg-white px-6 py-3 text-sm font-medium text-[#007755] transition hover:bg-[#f3fbf7]"
            >
              See how you learn
            </Link>
          </div>
        </div>

        <div className="relative mx-auto mt-12 hidden h-[340px] max-w-6xl px-8 md:block">
          <div className="absolute left-8 top-14 w-[34%] -rotate-2 rounded-xl border border-[#e2e0db] bg-white p-4 text-left shadow-[0_18px_40px_rgba(3,69,53,0.12)]">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">Your learning</p>
            <p className="mt-3 text-sm font-semibold">Week 1</p>
            <div className="mt-3 h-2 w-40 overflow-hidden rounded-full bg-[#e2e0db]">
              <div className="h-full w-1/3 rounded-full bg-[#007755]" />
            </div>
          </div>
          <div className="absolute right-8 top-14 w-[34%] rotate-2 rounded-xl border border-[#e2e0db] bg-white p-4 text-right shadow-[0_18px_40px_rgba(3,69,53,0.12)]">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">The weeks</p>
            <ul className="mt-3 space-y-2 text-sm font-semibold text-[#1c1c1b]">
              {(weekTitles.length > 0 ? weekTitles : ["Week 1"]).slice(0, 4).map((_, index) => (
                <li key={index}>Week {index + 1}</li>
              ))}
            </ul>
          </div>
          <div className="absolute left-1/2 top-0 z-10 w-[40%] -translate-x-1/2 rounded-xl border border-[#e2e0db] bg-white p-5 text-left shadow-[0_28px_60px_rgba(3,69,53,0.2)]">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">Course</p>
            <p className="mt-2 text-lg font-bold leading-snug">{featured?.title ?? "UltimaSpark Academy"}</p>
            <p className="mt-2 text-sm font-semibold text-[#007755]">{featured?.startingPriceLabel ?? "See the course"}</p>
            <p className="mt-3 text-sm text-[#555]">{featured ? `${featured.weekCount} weeks · ${featured.coach?.name ?? "Your coach"}` : "Lessons, notes, and quizzes in one place."}</p>
            <p className="mt-4 inline-flex rounded-lg bg-[#007755] px-4 py-2 text-sm font-semibold text-white">View course</p>
          </div>
        </div>

        <div className="relative mx-auto mt-8 max-w-sm px-4 md:hidden">
          <div className="rounded-xl border border-[#e2e0db] bg-white p-5 text-left shadow-[0_20px_40px_rgba(3,69,53,0.14)]">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">Course</p>
            <p className="mt-2 text-lg font-bold leading-snug">{featured?.title ?? "UltimaSpark Academy"}</p>
            <p className="mt-2 text-sm text-[#555]">{featured ? `${featured.weekCount} weeks` : "One programme"}</p>
          </div>
        </div>

        <dl className="relative z-10 mx-auto grid max-w-5xl grid-cols-2 gap-6 bg-white px-4 py-10 text-center md:grid-cols-4 md:px-6">
          {[
            [featured?.weekCount ?? weeks, "Weeks"],
            [featuredLessons, featuredLessons === 1 ? "Lesson" : "Lessons"],
            [paths.length, "Ways to study"],
            [featured?.cohorts[0] ?? "Live class", "First cohort"],
          ].map(([value, label]) => (
            <div key={String(label)}>
              <dt className="text-2xl font-extrabold text-[#007755] sm:text-3xl">{value}</dt>
              <dd className="mt-1 text-sm text-[#5c5c5c]">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 md:px-6">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#007755]">Why learners stay</p>
        <h2 className="mt-2 text-3xl font-bold text-[#1c1c1b]">Everything for the course is in one place</h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((item) => (
            <li key={item.title}>
              <item.icon className="h-6 w-6 text-[#007755]" aria-hidden />
              <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#555]">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {categories.length > 0 ? (
        <section id="categories" className="scroll-mt-24 bg-[#f1f2f8]">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-6">
            <h2 className="text-2xl font-bold">Explore by category</h2>
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((category) => (
                <Link
                  key={category}
                  href={`/courses?category=${encodeURIComponent(category)}#catalogue`}
                  className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#1c1c1b] ring-1 ring-[#e2e0db] transition hover:ring-[#007755]"
                >
                  {category}
                </Link>
              ))}
              <Link
                href="/courses"
                className="rounded-lg border border-[#1c1c1b] px-4 py-2 text-sm font-semibold"
              >
                Browse all courses
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section id="courses" className="scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#007755]">Catalogue</p>
              <h2 className="mt-2 text-3xl font-bold">Explore courses</h2>
            </div>
            <Link href="/courses" className="text-sm font-semibold text-[#007755] hover:underline">
              Browse all courses
            </Link>
          </div>
          {preview.length === 0 ? (
            <p className="mt-6 text-sm text-[#555]">No courses are published yet.</p>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {preview.map((course) => (
                <CourseCard key={course.slug} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="paths" className="scroll-mt-24 bg-[#f1f2f8]">
        <div className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#007755]">How you learn</p>
          <h2 className="mt-2 text-3xl font-bold">Choose a way to study</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#555]">
            These are not separate schools. They are the ways a course can be taken.
          </p>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {paths.map((path) => (
              <article key={path.title} className="flex flex-col rounded-lg border border-[#e2e0db] bg-white p-5">
                <div className="flex h-6 items-center justify-between gap-3">
                  <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#007755]">{path.kicker}</p>
                  {path.badge ? (
                    <span className="rounded bg-[#ed0014] px-2 py-1 text-[11px] font-semibold text-white">{path.badge}</span>
                  ) : (
                    <span className="invisible rounded px-2 py-1 text-[11px]">Private 1-1</span>
                  )}
                </div>
                <h3 className="mt-3 text-2xl font-bold">{path.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-[#555]">{path.body}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {path.matches.length === 0 ? (
                    <li className="text-[#555]">No published course offers this yet.</li>
                  ) : (
                    path.matches.map((course) => (
                      <li key={course.slug}>
                        <Link href={`/courses/${course.slug}`} className="font-semibold text-[#1c1c1b] hover:text-[#007755]">
                          {course.title}
                        </Link>
                      </li>
                    ))
                  )}
                </ul>
                <Link
                  href="/courses"
                  className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-[#007755] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#034535]"
                >
                  See courses
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:px-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#007755]">The academy</p>
          <h2 className="mt-2 text-3xl font-bold">What is on the site today</h2>
          <p className="mt-3 text-sm leading-6 text-[#555]">
            These counts come from the published courses and coaches. They are not estimates.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          {[
            [courses.length, courses.length === 1 ? "Course" : "Courses"],
            [teachingCoaches.length, teachingCoaches.length === 1 ? "Coach" : "Coaches"],
            [weeks, weeks === 1 ? "Week of lessons" : "Weeks of lessons"],
            [lessons, lessons === 1 ? "Lesson written" : "Lessons written"],
          ].map(([value, label]) => (
            <div key={String(label)} className="rounded-lg border border-[#e2e0db] bg-white p-4">
              <dt className="text-3xl font-bold text-[#1c1c1b]">{value}</dt>
              <dd className="mt-1 text-sm text-[#555]">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-[#f1f2f8]">
        <div className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#007755]">Instructors</p>
              <h2 className="mt-2 text-3xl font-bold">Learn from the coaches</h2>
            </div>
            <Link href="/coaches" className="text-sm font-semibold text-[#007755] hover:underline">
              All coaches
            </Link>
          </div>
          {teachingCoaches.length === 0 ? (
            <p className="mt-6 text-sm text-[#555]">No coach is attached to a published course yet.</p>
          ) : (
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {teachingCoaches.map((coach) => {
                const teaching = courses.filter((course) => course.coach?.id === coach.id);
                const initial = coach.name.trim().slice(0, 1).toUpperCase() || "?";
                return (
                  <li key={coach.id} className="rounded-lg border border-[#e2e0db] bg-white p-4">
                    {coach.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={coach.photoUrl} alt="" className="h-16 w-16 rounded-lg object-cover" />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[#007755] text-xl font-bold text-white">
                        {initial}
                      </div>
                    )}
                    <h3 className="mt-3 font-semibold">{coach.name}</h3>
                    {coach.role ? <p className="text-sm text-[#555]">{coach.role}</p> : null}
                    <p className="mt-2 text-sm text-[#555]">
                      {teaching.length} {teaching.length === 1 ? "course" : "courses"}
                    </p>
                    <Link href={`/coaches#${coach.id}`} className="mt-3 inline-flex text-sm font-semibold text-[#007755] hover:underline">
                      View profile
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
