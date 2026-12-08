import Link from "next/link";
import { EbookSection } from "@/components/EbookSection";
import { PlaceholderNote } from "@/components/PlaceholderNote";
import { PricingCards } from "@/components/PricingCards";
import Testimonials from "@/components/Testimonials";
import { TutorSection } from "@/components/TutorSection";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { COACHES, PRICES, WHATSAPP_MESSAGES, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Vibe coding for beginners",
  absoluteTitle: "UltimaSpark Academy — Vibe coding for beginners in Nigeria",
  description:
    "Nigerian beginners: learn to build websites and apps with AI, with no coding background. Group cohort ₦50,000 or one-on-one ₦350,000. Enrol on WhatsApp with Nadinho in Imo State.",
  path: "/",
});

const BUILDS = [
  {
    title: "A website you can send on WhatsApp",
    body: "A simple page with your words and pictures, that opens properly on a phone.",
  },
  {
    title: "A small app that does one job",
    body: "Something like a page that takes a name or an order and shows a result.",
  },
  {
    title: "The habit of fixing the AI",
    body: "You will read what the AI wrote and change it when it is wrong, with a tutor nearby.",
  },
];

const STEPS = [
  ["1", "Message Nadinho", "Tap Enrol on WhatsApp and say you are a beginner."],
  ["2", "Pick a class", `Group cohort ${PRICES.group.label}, or one-on-one ${PRICES.oneOnOne.label}.`],
  ["3", "Pay the way he sends", "He replies with how to pay and when the class starts."],
  ["4", "Build with AI", "You make a website or a small app, and you are not left alone when you get stuck."],
];

export default function HomePage() {
  return (
    <div className="space-y-10 sm:space-y-14">
      <section className="pt-1">
        <p className="text-sm font-semibold text-spark-ink">
          Vibe coding classes for beginners in Nigeria
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight text-text-primary sm:text-5xl sm:leading-tight">
          Learn to build websites and apps with AI.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
          No coding background needed. UltimaSpark Academy is Nadinho&apos;s class for beginners,
          based in Imo State. You learn by building, in a group or one-on-one.
        </p>
        <dl className="mt-4 grid max-w-lg grid-cols-2 gap-2">
          <div className="rounded-xl border border-primary/30 bg-surface px-3 py-2">
            <dt className="text-xs font-semibold text-spark-ink">{PRICES.group.name}</dt>
            <dd className="text-lg font-bold text-text-primary">{PRICES.group.label}</dd>
            <dd className="text-xs text-text-secondary">{PRICES.group.detail}</dd>
          </div>
          <div className="rounded-xl border border-border bg-surface px-3 py-2">
            <dt className="text-xs font-semibold text-spark-ink">{PRICES.oneOnOne.name}</dt>
            <dd className="text-lg font-bold text-text-primary">{PRICES.oneOnOne.label}</dd>
            <dd className="text-xs text-text-secondary">{PRICES.oneOnOne.detail}</dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <WhatsAppButton message={WHATSAPP_MESSAGES.enrol} className="w-full sm:w-auto">
            Enrol on WhatsApp
          </WhatsAppButton>
          <Link
            href="#build"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-text-primary transition hover:border-[#0f766e]"
          >
            See what you&apos;ll build
          </Link>
        </div>
      </section>

      <section aria-label="Courses" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Two classes
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          Vibe Coding is for beginners. n8n Automation is a separate class, with its own coach.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <article className="flex flex-col rounded-2xl border-2 border-primary bg-surface p-4">
            <p className="text-sm font-semibold text-spark-ink">For beginners</p>
            <h3 className="mt-1 text-xl font-bold text-text-primary">Vibe Coding</h3>
            <p className="mt-2 text-sm text-text-secondary">Coach: {COACHES.nadinho.name}</p>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">
              Build websites and apps with AI. No coding background needed.
            </p>
            <p className="mt-3 text-sm font-semibold text-text-primary">
              {PRICES.group.label} group · {PRICES.oneOnOne.label} one-on-one
            </p>
            <Link
              href="/courses/vibe-coding"
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white"
            >
              See the Vibe Coding class
            </Link>
          </article>
          <article className="flex flex-col rounded-2xl border border-border bg-surface p-4">
            <p className="text-sm font-semibold text-spark-ink">For business tasks</p>
            <h3 className="mt-1 text-xl font-bold text-text-primary">n8n Automation</h3>
            <p className="mt-2 text-sm text-text-secondary">Coach: {COACHES.chibz.name}</p>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">
              Connect your apps so forms, alerts, and follow-ups run without copying and pasting. Not the beginner coding class.
            </p>
            <p className="mt-3 text-sm font-semibold text-text-primary">Price not published yet</p>
            <Link
              href="/n8n-automation"
              className="mt-4 inline-flex items-center justify-center rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-text-primary"
            >
              See the n8n class
            </Link>
          </article>
        </div>
      </section>

      <section id="build" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          See what you will build
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          These are the kinds of projects the class is for. They are not claimed student results.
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

      <PricingCards />

      <section id="how-it-works" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          How it works
        </h2>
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

      <Testimonials />
      <TutorSection />
      <EbookSection />

      <section id="faq" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Questions beginners ask
        </h2>
        <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-surface">
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              Do I need to know how to code?
            </summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              No. The vibe coding class is for beginners. You tell the AI what you want to build, then Nadinho shows you how to check it, fix it, and finish a real project.
            </p>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              What do I need?
            </summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              A phone or a laptop, WhatsApp, and an internet connection. A lot of students are on mobile data. Say so in your message and we will keep files light.
            </p>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              How do I pay?
            </summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              The group cohort is {PRICES.group.label} per student. One-on-one is {PRICES.oneOnOne.label}. You enrol on WhatsApp, and Nadinho sends the payment steps there. Bank details are not published on this page.
            </p>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              When is the next class, and is it online?
            </summary>
            <div className="space-y-2 pt-2">
              <PlaceholderNote>
                Add the next group days and time, and say whether the class meets in person in Imo State, online, or both. Until this is filled in, students are told to ask on WhatsApp.
              </PlaceholderNote>
            </div>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              What is the difference between the two prices?
            </summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              The group is a class with other beginners at {PRICES.group.label}. One-on-one is only you and Nadinho at {PRICES.oneOnOne.label}. Both are for learning to build with AI.
            </p>
          </details>
          <details className="px-4 py-3">
            <summary className="cursor-pointer font-semibold text-text-primary">
              Is this the same as UltimaSpark Agency?
            </summary>
            <p className="pt-2 text-sm leading-relaxed text-text-secondary">
              No. The Academy teaches you to build. The Agency builds systems for businesses. The Agency link is in the footer.
            </p>
          </details>
        </div>
      </section>

      <section className="rounded-2xl bg-primary px-4 py-6 text-white sm:px-6 sm:py-8">
        <h2 className="text-2xl font-bold tracking-tight">Enrol on WhatsApp</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
          Tell Nadinho you are a beginner and which option you want: the group at {PRICES.group.label}, or one-on-one at {PRICES.oneOnOne.label}.
        </p>
        <WhatsAppButton message={WHATSAPP_MESSAGES.enrol} variant="onDark" className="mt-4 w-full sm:w-auto">
          Enrol on WhatsApp
        </WhatsAppButton>
      </section>
    </div>
  );
}
