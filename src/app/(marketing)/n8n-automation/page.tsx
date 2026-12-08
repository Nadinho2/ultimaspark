import Link from "next/link";
import { CoachSection } from "@/components/CoachSection";
import { CourseOutline } from "@/components/CourseOutline";
import { PlaceholderNote } from "@/components/PlaceholderNote";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { outlineWeeks, publicLead } from "@/lib/course-outline";
import { getCourses } from "@/lib/courses";
import { coachForCourse, pageMetadata, WHATSAPP_MESSAGES } from "@/lib/site";

export const metadata = pageMetadata({
  title: "n8n Automation",
  absoluteTitle: "n8n Automation — automate business tasks with Chibz Chibueze",
  description:
    "n8n Automation at UltimaSpark Academy is coached by Chibz Chibueze. Learn to connect apps so forms, alerts, and AI steps run without copying and pasting. Not the beginner coding class.",
  path: "/n8n-automation",
});

const BUILDS = [
  {
    title: "A form that lands in a sheet",
    body: "Someone fills a form. The row shows up in a spreadsheet without you copying it.",
  },
  {
    title: "A WhatsApp or email alert",
    body: "A new enquiry can ping you, or your customer, instead of sitting unseen.",
  },
  {
    title: "An AI step inside the flow",
    body: "n8n can draft a reply or sort a message, then hand the result to the next app.",
  },
];

export default async function N8nAutomationPage() {
  const courses = await getCourses();
  const course = courses.find((item) => item.slug === "n8n");
  const lead = publicLead({
    slug: "n8n",
    title: course?.title ?? "n8n Automation",
    description: course?.description ?? "",
  });
  const weeks = course ? outlineWeeks(course) : [];
  const coach = coachForCourse("n8n");

  return (
    <div className="space-y-10 sm:space-y-14">
      <section className="pt-1">
        <p className="text-sm font-semibold text-spark-ink">n8n Automation · Coach: {coach.name}</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight text-text-primary sm:text-5xl sm:leading-tight">
          Automate the busywork in your business.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
          Connect the apps you already use so a form, an alert, or a follow-up can happen without copying and pasting. This is not the beginner coding class. Chibz Chibueze is the coach.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary">
          Want to build a website or an app and you have never coded? Start with{" "}
          <Link href="/courses/vibe-coding" className="font-semibold text-primary hover:text-spark-ink">
            Vibe Coding
          </Link>{" "}
          with Nadinho.
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <WhatsAppButton message={WHATSAPP_MESSAGES.n8n} className="w-full sm:w-auto">
            Ask about n8n on WhatsApp
          </WhatsAppButton>
          <Link
            href="#build"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-text-primary transition hover:border-[#0f766e]"
          >
            See what you&apos;ll automate
          </Link>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Who this class is for
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["Business tasks", "You repeat the same job: copying a form into a sheet, chasing a lead, or sending the same update."],
            ["Apps you already use", "You want those apps to talk to each other. n8n is the tool that joins them."],
            ["Not the coding class", "If you want to learn to build a website or an app from zero, that is Vibe Coding, not this page."],
          ].map(([title, body]) => (
            <li key={title} className="rounded-2xl border border-border bg-surface p-4">
              <h3 className="font-semibold text-text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="build" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          See what you will automate
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          These are the kinds of workflows the class is for. They are not claimed student results. Only weeks already saved in the course record are listed as lessons.
        </p>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {BUILDS.map((item, index) => (
            <li key={item.title} className="rounded-2xl border border-border bg-surface p-4">
              <p className="text-sm font-semibold text-spark-ink">0{index + 1}</p>
              <h3 className="mt-1 font-semibold text-text-primary">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {weeks.length > 0 ? (
        <CourseOutline weeks={weeks} note={lead.syllabusNote} />
      ) : (
        <PlaceholderNote>
          The n8n course record could not be loaded. The week list will appear when the course data is available. Do not invent the missing weeks.
        </PlaceholderNote>
      )}

      <CoachSection coach={coach} heading="Meet Chibz Chibueze" />

      <section id="pricing" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          How to join
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          Message the academy on WhatsApp and say you want the n8n class. The message names n8n, not Vibe Coding. Chibz Chibueze is the coach. The price is not on this page yet.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <article className="rounded-2xl border border-dashed border-[#0f766e] bg-surface p-4">
            <h3 className="text-lg font-bold text-text-primary">Group class</h3>
            <p className="mt-2 text-2xl font-bold text-text-primary">Price not set</p>
            <p className="mt-2 text-sm text-text-secondary">No n8n group price is saved in the site.</p>
          </article>
          <article className="rounded-2xl border border-dashed border-[#0f766e] bg-surface p-4">
            <h3 className="text-lg font-bold text-text-primary">One-on-one</h3>
            <p className="mt-2 text-2xl font-bold text-text-primary">Price not set</p>
            <p className="mt-2 text-sm text-text-secondary">No n8n one-on-one price is saved in the site.</p>
          </article>
        </div>
        <div className="mt-3">
          <PlaceholderNote>
            Add the real n8n prices here, or remove a card if the class is only offered one way. Do not copy the Vibe Coding fees (₦50,000 and ₦350,000) unless they are actually the same.
          </PlaceholderNote>
        </div>
        <WhatsAppButton message={WHATSAPP_MESSAGES.n8n} className="mt-4 w-full sm:w-auto">
          Ask about n8n on WhatsApp
        </WhatsAppButton>
      </section>

      <section id="faq" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Questions about this class
        </h2>
        <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-surface">
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              Is this the beginner coding class?
            </summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              No. Vibe Coding is the beginner class for building websites and apps with AI. Nadinho teaches that. This page is n8n Automation, for connecting apps and cutting repeated business work.
            </p>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              Who is the coach?
            </summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              Chibz Chibueze. His photo and personal bio are still placeholders for Nadinho to fill in.
            </p>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              What do I need?
            </summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              A laptop is the practical way to build n8n workflows. You also need WhatsApp to enrol. Say if you are on mobile data.
            </p>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              How do I pay?
            </summary>
            <div className="space-y-2 pt-2">
              <p className="text-sm leading-relaxed text-text-secondary">
                Ask on WhatsApp. Payment steps come back in that chat. Bank details are not published here, and neither is the fee.
              </p>
              <PlaceholderNote>
                Add how n8n students pay, once the price is decided.
              </PlaceholderNote>
            </div>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              When is the next class?
            </summary>
            <div className="pt-2">
              <PlaceholderNote>
                Add the next n8n class days and time, and whether it is in person, online, or both.
              </PlaceholderNote>
            </div>
          </details>
        </div>
      </section>

      <section className="rounded-2xl bg-primary px-4 py-6 text-white sm:px-6 sm:py-8">
        <h2 className="text-2xl font-bold tracking-tight">Ask about n8n on WhatsApp</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
          The message says this is the n8n Automation class with UltimaSpark, not Vibe Coding. Chibz Chibueze is the coach.
        </p>
        <WhatsAppButton message={WHATSAPP_MESSAGES.n8n} variant="onDark" className="mt-4 w-full sm:w-auto">
          Ask about n8n on WhatsApp
        </WhatsAppButton>
      </section>
    </div>
  );
}
