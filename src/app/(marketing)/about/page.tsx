import Link from "next/link";
import { TutorSection } from "@/components/TutorSection";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { PRICES, WHATSAPP_MESSAGES, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About the tutor",
  description:
    "Meet Nadinho, the vibe coding tutor behind UltimaSpark Academy in Imo State, Nigeria. Beginners learn to build websites and apps with AI.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="space-y-8">
      <TutorSection variant="full" />
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-text-primary">How a class works</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          You message on WhatsApp, pick the group at {PRICES.group.label} or one-on-one at {PRICES.oneOnOne.label}, and build a website or a small app with AI. You do not need a coding background. Lesson videos in the student dashboard open after a seat is confirmed.
        </p>
        <p className="max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          UltimaSpark Agency, which builds systems for businesses, is separate. It is linked in the footer and is not the class.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <WhatsAppButton message={WHATSAPP_MESSAGES.enrol} className="w-full sm:w-auto">
            Enrol on WhatsApp
          </WhatsAppButton>
          <Link
            href="/courses/vibe-coding"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-text-primary"
          >
            Vibe Coding class
          </Link>
        </div>
      </section>
    </div>
  );
}
