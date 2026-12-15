import Link from "next/link";
import { BookOpen, Clock3, LayoutGrid, Users } from "lucide-react";
import { CourseCard, lessonCount } from "@/components/academy/CourseCard";
import type { CatalogueCourse } from "@/lib/catalogue";
import type { Coach } from "@/lib/coaches";
import { formatNaira } from "@/lib/site";

function lowest(values: Array<number | null>) {
  const amounts = values.filter((value): value is number => value !== null);
  if (amounts.length === 0) return null;
  return Math.min(...amounts);
}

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
      body: "Work through the lessons yourself. They open after payment is confirmed.",
      matches: courses.filter((course) => course.selfPacedEnabled),
      price: lowest(courses.filter((course) => course.selfPacedEnabled).map((course) => course.priceSelfPacedNgn)),
      badge: "",
    },
    {
      title: "Live class",
      kicker: "With a cohort",
      body: "Join other learners for the live version of a course.",
      matches: courses.filter((course) => course.groupEnabled),
      price: lowest(courses.filter((course) => course.groupEnabled).map((course) => course.priceGroupNgn)),
      badge: "",
    },
    {
      title: "Private 1-1",
      kicker: "With your coach",
      body: "The same course, with sessions your coach schedules with you.",
      matches: courses.filter((course) => course.oneOnOneEnabled),
      price: lowest(courses.filter((course) => course.oneOnOneEnabled).map((course) => course.priceOneOnOneNgn)),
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

  return (
    <div className="bg-white text-[#1c1c1b]">
      <section className="bg-[#f1f2f8]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#007755]">UltimaSpark Academy</p>
            <h1 className="mt-3 max-w-xl text-4xl font-bold leading-tight text-[#1c1c1b] sm:text-5xl sm:leading-[1.15]">
              Build real skills with courses in AI, automation, and coding
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-[#555]">
              Pick a course, then choose how you learn. Study on your own, join a live class, or work one-on-one with a coach.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/courses"
                className="inline-flex items-center justify-center rounded-lg bg-[#007755] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#034535]"
              >
                Explore courses
              </Link>
              <Link
                href="/coaches"
                className="inline-flex items-center justify-center rounded-lg border border-[#1c1c1b] bg-transparent px-6 py-3 text-sm font-semibold text-[#1c1c1b] transition hover:bg-white"
              >
                Meet the coaches
              </Link>
            </div>
          </div>
          <ul className="space-y-3">
            {[
              ["A clear path", "Every course is split into weeks, so you can see what comes next."],
              ["One place to learn", "Lessons, notes, and quizzes live in your dashboard after you enrol."],
              ["Skills you can use", "Leave with a website, an automation, or an agent you built yourself."],
            ].map(([title, body]) => (
              <li key={title} className="rounded-lg border border-[#e2e0db] bg-white p-4">
                <p className="font-semibold text-[#1c1c1b]">{title}</p>
                <p className="mt-1 text-sm leading-6 text-[#555]">{body}</p>
              </li>
            ))}
          </ul>
        </div>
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
            These are not separate schools. They are the ways a course can be taken. A course page only offers the options that have a price.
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
                <p className="mt-2 text-sm leading-6 text-[#555]">{path.body}</p>
                <p className={`mt-4 text-lg font-semibold ${path.price !== null ? "text-[#007755]" : "text-[#555]"}`}>
                  {path.price !== null ? `From ${formatNaira(path.price)}` : "No fee published yet"}
                </p>
                <ul className="mt-4 flex-1 space-y-2 text-sm">
                  {path.matches.length === 0 ? (
                    <li className="text-[#555]">No published course has this option priced yet.</li>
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
