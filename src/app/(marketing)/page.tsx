import Link from "next/link";
import { CourseBrowser } from "@/components/CourseBrowser";
import { EbookSection } from "@/components/EbookSection";
import { PlaceholderNote } from "@/components/PlaceholderNote";
import Testimonials from "@/components/Testimonials";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { featuredCourses, getPublishedCourses } from "@/lib/catalogue";
import { getCoaches } from "@/lib/coaches";
import { ACADEMY_WHATSAPP_MESSAGE, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "UltimaSpark Academy",
  absoluteTitle: "UltimaSpark Academy — practical tech and AI skills",
  description:
    "UltimaSpark Academy teaches practical tech and AI skills with live coaches, for learners in Nigeria. Browse courses and join on WhatsApp.",
  path: "/",
});

const STEPS = [
  ["1", "Pick a course", "Read what the class covers and who teaches it."],
  ["2", "Chat on WhatsApp", "Tell us which course you want. There is no sign-up wall."],
  ["3", "Pay", "The coach sends the amount and how to pay. Fees differ by course."],
  ["4", "Join your class", "You get the schedule and, after you are enrolled, your lessons."],
];

export default async function HomePage() {
  const [courses, coaches] = await Promise.all([getPublishedCourses(), getCoaches()]);
  const featured = featuredCourses(courses);

  return (
    <div className="space-y-10 sm:space-y-14">
      <section className="pt-1">
        <p className="text-sm font-semibold text-spark-ink">UltimaSpark Academy</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight text-text-primary sm:text-5xl sm:leading-tight">
          Learn practical tech and AI skills with live coaches.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
          For learners in Nigeria. Choose a course, then chat with us on WhatsApp to join a class.
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Link
            href="#courses"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white"
          >
            Browse courses
          </Link>
          <WhatsAppButton message={ACADEMY_WHATSAPP_MESSAGE} className="w-full sm:w-auto">
            Chat with us on WhatsApp
          </WhatsAppButton>
        </div>
      </section>

      <section id="courses" className="scroll-mt-24">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">Courses</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">
              Featured classes from the course list. A new course appears here when it is marked featured in the admin dashboard.
            </p>
          </div>
          <Link href="/courses" className="text-sm font-semibold text-primary hover:text-spark-ink">
            View all courses
          </Link>
        </div>
        <div className="mt-4">
          <CourseBrowser courses={featured} />
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">How it works</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([step, title, body]) => (
            <li key={step} className="rounded-2xl border border-border bg-surface p-4">
              <p className="text-sm font-semibold text-spark-ink">Step {step}</p>
              <h3 className="mt-1 font-semibold text-text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="coaches" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">Meet the coaches</h2>
        <p className="mt-2 max-w-2xl text-sm text-text-secondary">
          Each course lists its coach. Photos and bios appear when they are saved.
        </p>
        {coaches.length === 0 ? (
          <div className="mt-4">
            <PlaceholderNote>No coaches are saved yet. Add them in Admin, then attach one to each course.</PlaceholderNote>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {coaches.map((coach) => (
              <li key={coach.id} className="rounded-2xl border border-border bg-surface p-4">
                <div className="flex gap-4">
                  {coach.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coach.photoUrl} alt="" className="h-20 w-20 rounded-xl object-cover" />
                  ) : (
                    <div
                      className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-[#0f766e] bg-[#f0fdfa] text-center text-[10px] font-semibold text-[#134e4a]"
                      role="img"
                      aria-label={`Photo placeholder for ${coach.name}`}
                    >
                      Photo
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-text-primary">{coach.name}</h3>
                    {coach.role ? <p className="text-sm font-semibold text-spark-ink">{coach.role}</p> : null}
                    {coach.bio ? (
                      <p className="mt-2 text-sm leading-relaxed text-text-secondary">{coach.bio}</p>
                    ) : (
                      <div className="mt-2">
                        <PlaceholderNote>Bio for {coach.name} is not written yet.</PlaceholderNote>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Testimonials />
      <EbookSection />

      <section id="faq" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Questions
        </h2>
        <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-surface">
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">How do I join a course?</summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              Open the course, then chat on WhatsApp. The message names that course. You do not have to create an account to ask.
            </p>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">Do all courses cost the same?</summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              No. Each course shows its own price, or “Ask for price” when a fee has not been saved yet.
            </p>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">What do I need?</summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              WhatsApp, and a phone or laptop. The course page says if a laptop is the practical way to follow along. Tell us if you are on mobile data.
            </p>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">Is this the same as UltimaSpark Agency?</summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              No. The Academy teaches classes. The Agency builds systems for businesses. The Agency link is in the footer.
            </p>
          </details>
        </div>
      </section>

      <section className="rounded-2xl bg-primary px-4 py-6 text-white sm:px-6 sm:py-8">
        <h2 className="text-2xl font-bold tracking-tight">Not sure which course fits?</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
          Send a message and say what you want to learn. We will point you to a class.
        </p>
        <WhatsAppButton message={ACADEMY_WHATSAPP_MESSAGE} variant="onDark" className="mt-4 w-full sm:w-auto">
          Chat with us on WhatsApp
        </WhatsAppButton>
      </section>
    </div>
  );
}
