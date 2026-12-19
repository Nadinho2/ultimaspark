import Link from "next/link";
import { pageMetadata, WHATSAPP_NUMBER, whatsappHref } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy policy",
  description:
    "How UltimaSpark Academy in Nigeria collects and uses personal information for accounts, courses, payments, and messages.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-spark-ink">Legal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-sm font-semibold text-text-primary">Last updated: 8 December 2026</p>
        <p className="mt-6 text-base leading-relaxed text-text-secondary">
          UltimaSpark Academy (&ldquo;we&rdquo;) teaches from Nigeria. This policy explains what we collect when you use ultimaspark.com, create an account, buy a course, send a testimonial, or message us. It is written for the Nigeria Data Protection Act 2023. We do not publish a street address or a company registration number on this site.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-3xl space-y-10 text-base leading-relaxed text-text-secondary">
        <section>
          <h2 className="text-xl font-semibold text-text-primary">1. Who is responsible</h2>
          <p className="mt-3">
            UltimaSpark Academy decides why and how your personal information is used for the academy website, courses, and related messages. UltimaSpark Agency work, such as a website or automation project, is arranged separately. Messages you send us about agency work are covered by this same policy.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">2. Information we collect</h2>
          <ul className="mt-3 list-inside list-disc space-y-2 marker:text-spark-ink">
            <li>
              <span className="font-medium text-text-primary">Account.</span> When you sign up, Clerk stores your name, email address, and sign-in details. We keep your course access on that account.
            </li>
            <li>
              <span className="font-medium text-text-primary">Courses.</span> We store which course you joined, whether it is self-paced, a group cohort, or one-on-one, the cohort you picked, lesson progress, and certificate claims.
            </li>
            <li>
              <span className="font-medium text-text-primary">Payments.</span> We send your name and email to Bachs for checkout. We match guest payments to a verified account email. We store the payment reference, amount, status, email, course, and learning type in Supabase. We do not store your card number.
            </li>
            <li>
              <span className="font-medium text-text-primary">Messages.</span> WhatsApp chats, testimonial submissions, and emails you send us. Lesson and welcome emails go out through Resend when that service is switched on. The footer form stores an email address if you ask for class updates.
            </li>
            <li>
              <span className="font-medium text-text-primary">Technical data.</span> Our host, Vercel, may keep ordinary server logs such as IP address and browser type so the site can run and be kept secure. We do not run a separate analytics product such as Google Analytics.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">3. Why we use it</h2>
          <ul className="mt-3 list-inside list-disc space-y-2 marker:text-spark-ink">
            <li>To create your account and show the lessons you paid for.</li>
            <li>To take payment, confirm it, and handle a refund under the refund policy.</li>
            <li>To place you in the cohort you chose, or to ask your coach to schedule one-on-one sessions.</li>
            <li>To send a welcome email, a lesson notice, or a class update you asked for.</li>
            <li>To reply on WhatsApp and to review a testimonial before it is published.</li>
            <li>To keep the site secure and to meet a legal duty.</li>
          </ul>
          <p className="mt-3">
            Under the Nigeria Data Protection Act 2023 we rely on your consent where you choose to sign up, pay, or send a message, on the contract to deliver a course you bought, and on a legitimate need to keep accounts secure.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">4. Cookies</h2>
          <p className="mt-3">
            For guest checkout, we use a temporary cookie to check payment status for up to one day. We do not use advertising or analytics cookies. Clerk sets cookies so you can stay signed in. Your light or dark theme is saved in this browser and is not used to track you across other sites. You can block cookies in your browser. If you block the sign-in cookies, you will need to sign in again.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">5. Who else sees it</h2>
          <ul className="mt-3 list-inside list-disc space-y-2 marker:text-spark-ink">
            <li>Clerk, for accounts and sign-in.</li>
            <li>Supabase, for course records and payment rows.</li>
            <li>Bachs, for payment processing.</li>
            <li>Resend, when we send email.</li>
            <li>Vercel, which hosts the website.</li>
            <li>WhatsApp, when you choose to chat with us.</li>
          </ul>
          <p className="mt-3">
            Some of these companies process data outside Nigeria. We share only what they need to do that job.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">6. How long we keep it</h2>
          <p className="mt-3">
            Self-paced access does not expire, so we keep that enrolment while your account is open. Cohort and one-on-one records stay for the scheduled sessions and for a reasonable time afterwards so we can answer a question or a refund request. Payment rows are kept so we can show what was paid. You can ask us to delete your account when the law allows it.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">7. Your rights</h2>
          <p className="mt-3">
            The Nigeria Data Protection Act 2023 gives you the right to ask what we hold, to correct it, to delete it, to object to some uses, and to complain to the Nigeria Data Protection Commission. Email{" "}
            <a href="mailto:support@ultimaspark.com" className="font-medium text-primary underline-offset-4 hover:underline">
              support@ultimaspark.com
            </a>{" "}
            or message us on{" "}
            <a href={whatsappHref("Hi, I have a privacy request for UltimaSpark Academy.")} className="font-medium text-primary underline-offset-4 hover:underline">
              WhatsApp ({WHATSAPP_NUMBER})
            </a>
            . We may ask you to confirm it is your account before we change it.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">8. Children</h2>
          <p className="mt-3">
            The site is not aimed at children under 13. We do not knowingly keep their personal information. If you believe we have, contact us and we will delete it.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-text-primary">9. Changes</h2>
          <p className="mt-3">
            If this policy changes, we will update this page and the date at the top. Nigerian law governs this policy.
          </p>
        </section>
      </div>

      <div className="mx-auto mt-12 max-w-3xl flex flex-wrap gap-4 border-t border-border pt-8 text-sm">
        <Link href="/terms" className="font-medium text-primary hover:underline">Terms</Link>
        <Link href="/refund-policy" className="font-medium text-primary hover:underline">Refund policy</Link>
        <Link href="/" className="font-medium text-primary hover:underline">Back to home</Link>
      </div>
    </section>
  );
}
