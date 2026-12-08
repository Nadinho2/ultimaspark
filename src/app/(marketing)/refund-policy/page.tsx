import Link from "next/link";
import { REFUND_POLICY } from "@/lib/refund-policy";
import { pageMetadata, WHATSAPP_NUMBER, whatsappHref } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Refund policy",
  description: "How refunds work for self-paced, group cohort, and one-on-one courses at UltimaSpark Academy.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-spark-ink">Legal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl">Refund Policy</h1>
        <p className="mt-2 text-sm font-semibold text-text-primary">Last updated: {REFUND_POLICY.lastUpdated}</p>
        <p className="mt-6 text-base leading-relaxed text-text-secondary">
          This is the refund policy for courses paid on UltimaSpark Academy. Ask for a refund on WhatsApp ({WHATSAPP_NUMBER}) or by email at support@ultimaspark.com. Say the course, the option you bought, and the email on your account.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-3xl space-y-8 text-base leading-relaxed text-text-secondary">
        <section>
          <h2 className="text-xl font-semibold text-text-primary">Self-paced</h2>
          <p className="mt-3">{REFUND_POLICY.selfPaced}</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-text-primary">Group cohort</h2>
          <p className="mt-3">{REFUND_POLICY.cohort}</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-text-primary">One-on-one</h2>
          <p className="mt-3">{REFUND_POLICY.oneOnOne}</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-text-primary">How the money is returned</h2>
          <p className="mt-3">{REFUND_POLICY.method}</p>
          <p className="mt-3">
            <a href={whatsappHref("Hi, I want to ask about a refund for an UltimaSpark Academy course.")} className="font-semibold text-text-primary underline-offset-4 hover:underline">
              Chat on WhatsApp about a refund
            </a>
          </p>
        </section>
      </div>

      <div className="mx-auto mt-12 max-w-3xl flex flex-wrap gap-4 border-t border-border pt-8 text-sm">
        <Link href="/terms" className="font-medium text-primary hover:underline">Terms</Link>
        <Link href="/privacy-policy" className="font-medium text-primary hover:underline">Privacy policy</Link>
        <Link href="/" className="font-medium text-primary hover:underline">Back to home</Link>
      </div>
    </section>
  );
}
