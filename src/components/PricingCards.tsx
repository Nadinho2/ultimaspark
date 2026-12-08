import { PRICES, WHATSAPP_MESSAGES } from "@/lib/site";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export function PricingCards({
  heading = "Choose how you want to learn",
  intro = "Both options are live classes with Nadinho. You enrol on WhatsApp. Payment details are sent there, not through a sign-in form.",
  stacked = false,
}: {
  heading?: string;
  intro?: string;
  stacked?: boolean;
}) {
  return (
    <section id="pricing" className="scroll-mt-24">
      <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
        {heading}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
        {intro}
      </p>
      <div className={`mt-4 grid gap-3 sm:mt-5 sm:gap-4 ${stacked ? "" : "md:grid-cols-2"}`}>
        <article className="flex flex-col rounded-2xl border-2 border-primary bg-surface p-4 shadow-sm sm:p-5">
          <p className="text-sm font-semibold text-spark-ink">For beginners learning together</p>
          <h3 className="mt-2 text-lg font-bold text-text-primary">{PRICES.group.name}</h3>
          <p className="mt-2 text-3xl font-bold tracking-tight text-text-primary">
            {PRICES.group.label}
          </p>
          <p className="text-sm text-text-secondary">{PRICES.group.detail}</p>
          <ul className="mt-4 flex-1 space-y-2 text-sm leading-relaxed text-text-secondary">
            <li>A live class with other beginners.</li>
            <li>You learn to build a website or a small app with AI.</li>
            <li>Ask on WhatsApp for the next date. It is not listed on this page yet.</li>
          </ul>
          <WhatsAppButton message={WHATSAPP_MESSAGES.group} className="mt-5 w-full">
            Enrol in the group on WhatsApp
          </WhatsAppButton>
        </article>

        <article className="flex flex-col rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
          <p className="text-sm font-semibold text-spark-ink">For direct help</p>
          <h3 className="mt-2 text-lg font-bold text-text-primary">{PRICES.oneOnOne.name}</h3>
          <p className="mt-2 text-3xl font-bold tracking-tight text-text-primary">
            {PRICES.oneOnOne.label}
          </p>
          <p className="text-sm text-text-secondary">{PRICES.oneOnOne.detail}</p>
          <ul className="mt-4 flex-1 space-y-2 text-sm leading-relaxed text-text-secondary">
            <li>Only you and Nadinho.</li>
            <li>Same goal: build with AI, with more time for your questions.</li>
            <li>You agree the schedule with him on WhatsApp.</li>
          </ul>
          <WhatsAppButton message={WHATSAPP_MESSAGES.oneOnOne} className="mt-5 w-full">
            Enrol one-on-one on WhatsApp
          </WhatsAppButton>
        </article>
      </div>
    </section>
  );
}
