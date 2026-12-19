import Link from "next/link";
import { pageMetadata, WHATSAPP_NUMBER, whatsappHref } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of service",
  description: "The terms for using UltimaSpark Academy, buying a course, and contacting us on WhatsApp.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-spark-ink">Legal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl">Terms of Service</h1>
        <p className="mt-2 text-sm font-semibold text-text-primary">Last updated: 8 December 2026</p>
        <p className="mt-6 text-base leading-relaxed text-text-secondary">
          These terms cover UltimaSpark Academy at ultimaspark.com. We teach from Nigeria. Paying for a course means you agree to these terms and the{" "}
          <Link href="/refund-policy" className="font-semibold text-text-primary underline-offset-4 hover:underline">
            refund policy
          </Link>
          . We do not publish a street address or a company registration number here.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-3xl space-y-10 text-base leading-relaxed text-text-secondary">
        <section>
          <h2 className="text-xl font-semibold text-text-primary">1. Accounts</h2>
          <p className="mt-3">
            You can pay before creating an account. To access your purchase, sign in or create an account and verify the email you used at checkout. Accounts are provided by Clerk. Use your own email and keep your sign-in private. We may close an account that is used to abuse the site or share lesson videos publicly.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">2. Courses and access</h2>
          <ul className="mt-3 list-inside list-disc space-y-2 marker:text-spark-ink">
            <li>Self-paced access does not expire. Lessons open after Bachs confirms the payment.</li>
            <li>A group cohort places you in the cohort you chose. Live classes follow that cohort&apos;s schedule.</li>
            <li>One-on-one includes the same lessons as self-paced. Your coach contacts you to schedule the sessions.</li>
            <li>A price and a pay button appear only when that option is switched on for the course. If online payment is off, you can still ask on WhatsApp.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">3. Payments</h2>
          <p className="mt-3">
            Course payments are taken by Bachs in Nigerian naira, by card or bank transfer. We do not store your card number. Access is added after the payment is confirmed. A pending payment is not access. Refunds follow the refund policy.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">4. WhatsApp and testimonials</h2>
          <p className="mt-3">
            You can message us on WhatsApp at {WHATSAPP_NUMBER}. A chat is not a payment and does not enrol you by itself. A testimonial you submit is reviewed before it is shown. We will not publish it if you ask us to take it down.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">5. Agency work</h2>
          <p className="mt-3">
            UltimaSpark Agency projects, such as a website or an automation build, are agreed separately by message before work starts. Buying an academy course does not buy agency work, and an agency quote is not a course fee.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">6. Lessons are for you</h2>
          <p className="mt-3">
            Course videos and notes are for the person who enrolled. Do not resell them or post the recordings publicly.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">7. Law</h2>
          <p className="mt-3">
            Nigerian law governs these terms. Questions can go to{" "}
            <a href="mailto:support@ultimaspark.com" className="font-medium text-primary underline-offset-4 hover:underline">
              support@ultimaspark.com
            </a>{" "}
            or{" "}
            <a href={whatsappHref("Hi, I have a question about the UltimaSpark Academy terms.")} className="font-medium text-primary underline-offset-4 hover:underline">
              WhatsApp
            </a>
            .
          </p>
        </section>
      </div>

      <div className="mx-auto mt-12 max-w-3xl flex flex-wrap gap-4 border-t border-border pt-8 text-sm">
        <Link href="/privacy-policy" className="font-medium text-primary hover:underline">Privacy policy</Link>
        <Link href="/refund-policy" className="font-medium text-primary hover:underline">Refund policy</Link>
        <Link href="/" className="font-medium text-primary hover:underline">Back to home</Link>
      </div>
    </section>
  );
}
