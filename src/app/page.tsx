import Link from "next/link";
import { getMarketingCourses } from "@/lib/courses";
import { CourseCatalog } from "@/components/CourseCatalog";
import Testimonials from "@/components/Testimonials";

export default async function Home() {
  const courses = await getMarketingCourses();

  return (
    <>
      <section className="py-12 sm:py-16 lg:py-20">
        <p className="text-sm font-semibold text-spark">UltimaSpark Academy</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-text-primary sm:text-5xl">
          Learn a skill on your own, or in a live class.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
          Practical courses in AI automation and building software. Pick
          self-paced lessons, or join a cohort that meets live each week.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="#courses"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
          >
            Browse courses
          </Link>
          <Link
            href="#how-it-works"
            className="inline-flex items-center justify-center rounded-lg border border-border bg-surface px-5 py-3 text-sm font-semibold text-text-primary transition hover:border-spark"
          >
            How it works
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="text-lg font-semibold text-text-primary">Self-paced</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Watch the lessons when you have time. Each week opens after you
            finish the one before it. Notes, a short quiz, and a certificate
            stay in your account.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="text-lg font-semibold text-text-primary">Live class</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Join a cohort on a set schedule. Come to the live session, then
            rewatch the recording for that topic in your dashboard.
          </p>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 py-16">
        <h2 className="text-2xl font-bold text-text-primary">How it works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["1", "Choose a course", "Read the weeks and see what you will build."],
            ["2", "Pick how you learn", "Self-paced lessons, or a live class with a group."],
            ["3", "Create an account", "Request your seat. We confirm it before lessons open."],
            ["4", "Start learning", "Your course, progress, and recordings live in the dashboard."],
          ].map(([step, title, body]) => (
            <li key={step} className="rounded-2xl border border-border bg-bg p-5">
              <p className="text-sm font-semibold text-spark">Step {step}</p>
              <p className="mt-2 font-semibold text-text-primary">{title}</p>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="courses" className="scroll-mt-24 pb-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Courses</h2>
            <p className="mt-2 max-w-xl text-sm text-text-secondary">
              Every course can be taken self-paced. Live classes are listed on
              the course page when a cohort is open.
            </p>
          </div>
          <Link
            href="/courses"
            className="text-sm font-semibold text-primary hover:text-spark"
          >
            See all courses
          </Link>
        </div>
        <CourseCatalog courses={courses} />
      </section>

      <div className="py-12">
        <Testimonials />
      </div>
    </>
  );
}
