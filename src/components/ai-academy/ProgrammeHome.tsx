"use client";

import { useState } from "react";
import Link from "next/link";
import { startCourseCheckout } from "@/app/actions/checkout";
import {
  AUDIENCE,
  BY_HAND,
  CAPSTONES,
  CLASS_RHYTHM,
  DEFENCES,
  FAQS,
  MODULES,
  PERKS,
  PLANS,
  PROGRAMME,
  PROJECTS,
  TOOLS,
  WITH_SYSTEMS,
  programmeWhatsApp,
} from "@/lib/ai-academy-programme";

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#007755]">{children}</p>;
}

const card = "rounded-2xl border border-[#b4decc] bg-[#f7fffb] p-5 shadow-[0_8px_24px_rgba(3,69,53,0.06)]";
const btn = "inline-flex items-center justify-center rounded-xl bg-[#124cc0] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#082f87]";
const btnGhost = "inline-flex items-center justify-center rounded-xl border border-[#92afe1] bg-white px-5 py-3 text-sm font-semibold text-[#134abb]";
const payBtn = "flex w-full flex-col items-start rounded-xl bg-[#124cc0] px-5 py-4 text-left text-white transition hover:bg-[#082f87]";
const payBtnGhost = "flex w-full flex-col items-start rounded-xl border-2 border-[#124cc0] bg-white px-5 py-4 text-left text-[#134abb] transition hover:bg-[#eef4ff]";

const MASTERY_SLUG = "ai-mastery";

function signInForPayment(fields: Record<string, string>) {
  const query = new URLSearchParams({ start: fields.learningType });
  if (fields.cohort) query.set("cohort", fields.cohort);
  if (fields.currency) query.set("currency", fields.currency);
  return `/sign-in?redirect_url=${encodeURIComponent(`/courses/${MASTERY_SLUG}?${query.toString()}`)}`;
}

function PayFee({
  signedIn,
  className,
  kicker,
  amount,
  fields,
}: {
  signedIn: boolean;
  className: string;
  kicker: string;
  amount: string;
  fields: Record<string, string>;
}) {
  const label = (
    <>
      <span className={className.includes("text-white") ? "text-xs font-semibold uppercase tracking-wide text-white/80" : "text-xs font-semibold uppercase tracking-wide"}>
        {kicker}
      </span>
      <span className="mt-1 text-2xl font-bold">{amount}</span>
      <span className="mt-1 text-sm font-semibold">{signedIn ? "Continue to payment" : "Sign in to pay"}</span>
    </>
  );
  if (!signedIn) {
    return (
      <Link href={signInForPayment(fields)} className={className}>
        {label}
      </Link>
    );
  }
  return (
    <form action={startCourseCheckout}>
      <input type="hidden" name="courseSlug" value={MASTERY_SLUG} />
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}

export function ProgrammeHome({
  displayClass,
  bachsReady,
  signedIn,
  selfPacedNgn,
  cohortNgn,
  cohortName,
}: {
  displayClass: string;
  bachsReady: boolean;
  signedIn: boolean;
  selfPacedNgn: number | null;
  cohortNgn: number | null;
  cohortName: string;
}) {
  const [planId, setPlanId] = useState<(typeof PLANS)[number]["id"] | null>(null);
  const [hours, setHours] = useState(6);
  const plan = PLANS.find((item) => item.id === planId) ?? null;
  const saved = Math.round(hours * 5.5);

  return (
    <div className="-my-8 -ml-4 -mr-20 space-y-14 bg-[linear-gradient(112deg,#fcfffd_0%,#effaf4_42%,#c1f0dc_100%)] px-4 py-8 pr-20 text-[#003b39] sm:space-y-16 md:-ml-6 min-[1400px]:-mx-6 min-[1400px]:px-6 min-[1400px]:pr-6">
      <section className="grid items-center gap-8 overflow-hidden rounded-[28px] bg-[linear-gradient(110deg,#f3fcfa,#d2f3e9)] px-5 py-8 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-10">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-[#00456a]">{PROGRAMME.name}</p>
          <div className="mt-2 h-0.5 w-full max-w-md bg-[#007c6b]/30" />
          <h1 className={`${displayClass} mt-4 text-5xl font-extrabold leading-[1.02] tracking-tight text-[#003b39] sm:text-6xl`}>
            Build smart systems <span className="text-[#007755]">that work while you sleep.</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#294a59]">
            In 11 weeks of live classes with Chibueze, you’ll launch a website, produce an AI advert with original music, and build agents that handle real customer enquiries.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="/courses/ai-mastery" className={`${btn} w-full sm:w-auto`}>Pay on the website</a>
            <a href="#plans" className={`${btnGhost} w-full sm:w-auto`}>View fees</a>
          </div>
          <p className="mt-4 text-sm font-semibold text-[#003b39]">General Cohort · {PROGRAMME.startLabel}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {TOOLS.map((tool) => (
              <li key={tool} className="rounded-full border border-[#b4decc] bg-white/80 px-3 py-1 text-xs font-semibold text-[#154dbc]">
                {tool}
              </li>
            ))}
          </ul>
        </div>
        <img
          src="https://ultimaspark-ai-academy.pages.dev/ai-lab.png"
          alt="Illustration of the AI systems built in the programme"
          className="h-64 w-full rounded-3xl object-cover shadow-[0_16px_40px_rgba(3,69,53,0.15)] sm:h-80"
        />
      </section>

      <section className="grid gap-4 rounded-3xl bg-[linear-gradient(105deg,#023d34,#006146)] px-5 py-6 text-[#e3fff3] sm:grid-cols-3">
        {[
          ["11 weeks", "of live classes"],
          [PROGRAMME.learnersLabel, "learners trained by the academy"],
          ["6 months", "of recording access"],
        ].map(([strong, rest]) => (
          <p key={strong} className="border-l-4 border-[#28cc9c] pl-3 text-sm">
            <span className={`${displayClass} block text-3xl font-extrabold text-[#8ef5c5]`}>{strong}</span>
            {rest}
          </p>
        ))}
      </section>

      <section id="students">
        <Label>Student work</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39] sm:text-5xl`}>See what past students built</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {DEFENCES.map((item) => (
            <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer" className={`${card} transition hover:-translate-y-0.5 hover:border-[#008364]`}>
              <h3 className="font-semibold text-[#003b39]">Project defence</h3>
              <p className="mt-6 text-sm font-semibold text-[#124cc0]">{item.label} →</p>
            </a>
          ))}
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div>
          <Label>Live classes with Chibueze</Label>
          <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39] sm:text-5xl`}>What happens after you log off?</h2>
          <p className="mt-4 text-base leading-relaxed text-[#294a59]">
            Your website takes an enquiry overnight. A workflow sends a confirmation, and your assistant has a report ready by morning. Chibueze teaches this live so you can build these systems for your own business or for clients.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className={card}>
            <h3 className="font-semibold text-[#003b39]">By hand</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#294a59]">
              {BY_HAND.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
          <article className="rounded-2xl border-2 border-[#008364] bg-white p-5 shadow-[0_8px_24px_rgba(3,69,53,0.06)]">
            <h3 className="font-semibold text-[#003b39]">With the systems</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#294a59]">
              {WITH_SYSTEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section>
        <Label>Who it is for</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39] sm:text-5xl`}>Bring the work you already do</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {AUDIENCE.map((item) => (
            <article key={item.title} className={card}>
              <h3 className="text-lg font-semibold text-[#003b39]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#294a59]">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <Label>How the weeks run</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39] sm:text-5xl`}>Show up, build, review</h2>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2">
          {CLASS_RHYTHM.map(([title, body], index) => (
            <li key={title} className={card}>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">Step {index + 1}</p>
              <h3 className="mt-1 font-semibold text-[#003b39]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#294a59]">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="curriculum">
        <Label>11-week curriculum</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39] sm:text-5xl`}>What you’ll learn</h2>
        <div className="mt-6 space-y-2">
          {MODULES.map(([title, body], index) => (
            <details key={title} open={index === 0} className="rounded-2xl border border-[#b4decc] bg-white/90 px-4 py-3">
              <summary className="cursor-pointer font-semibold text-[#003b39]">
                <span className="mr-3 text-xs font-bold text-[#007755]">{String(index + 1).padStart(2, "0")}</span>
                {title}
              </summary>
              <p className="pb-2 pl-8 pt-2 text-sm leading-relaxed text-[#294a59]">{body}</p>
            </details>
          ))}
        </div>
      </section>

      <section>
        <Label>Your portfolio</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39] sm:text-5xl`}>Finish with three capstone projects</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {CAPSTONES.map(([num, title, body]) => (
            <article key={num} className={card}>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#007755]">{num}</p>
              <h3 className="mt-2 text-lg font-semibold text-[#003b39]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#294a59]">{body}</p>
            </article>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-2 text-sm font-semibold text-[#003b39]">
          {PERKS.map((perk) => (
            <li key={perk} className="rounded-full bg-[#034535] px-3 py-1 text-white">{perk}</li>
          ))}
        </ul>
      </section>

      <section id="projects">
        <Label>Portfolio</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39] sm:text-5xl`}>Some of our projects</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {PROJECTS.map((project) => (
            <a key={project.name} href={project.href} target="_blank" rel="noopener noreferrer" className="overflow-hidden rounded-2xl border border-[#b4decc] bg-[#f7fffb] shadow-[0_8px_24px_rgba(3,69,53,0.06)] transition hover:-translate-y-0.5">
              <img src={project.image} alt={`${project.host} homepage`} className="h-44 w-full object-cover" />
              <div className="p-4">
                <h3 className="font-semibold text-[#003b39]">{project.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#294a59]">{project.body}</p>
                <p className="mt-3 text-sm font-semibold text-[#154dbc]">Visit {project.host}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section id="plans">
        <Label>Payment is open now</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39] sm:text-5xl`}>Choose a fee and pay</h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#294a59]">
          Tap a price. {signedIn ? "You are signed in, so that continues straight to payment." : "That opens the sign-in page first."} After you sign in, Bachs takes the payment and your lessons open when it is confirmed.
          {bachsReady ? "" : " The payment connection is still being switched on, so sign-in is ready and the charge follows once that is live."}
        </p>
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          <article className={card}>
            <Label>Lessons only</Label>
            <h3 className="mt-2 text-xl font-semibold text-[#003b39]">Self-taught</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#294a59]">
              The lesson library, with no live class. Access does not expire once payment is confirmed.
            </p>
            {selfPacedNgn !== null ? (
              <div className="mt-4">
                <PayFee
                  signedIn={signedIn}
                  className={payBtn}
                  kicker={signedIn ? "Tap to pay and start" : "Sign in to pay and start"}
                  amount={`₦${selfPacedNgn.toLocaleString("en-NG")}`}
                  fields={{ learningType: "self_paced", currency: "NGN" }}
                />
              </div>
            ) : (
              <a
                href={programmeWhatsApp("Hello Chibueze, I want the self-taught lessons for AI Implementation and Automation Mastery. What is the fee?")}
                className={`${btnGhost} mt-4 w-full py-4`}
              >
                <span className="block text-xs font-semibold uppercase tracking-wide">No fee published yet</span>
                <span className="mt-1 block text-base">Ask Chibueze the self-taught price</span>
              </a>
            )}
            <p className="mt-3 text-xs leading-relaxed text-[#294a59]">
              {selfPacedNgn === null
                ? "A self-taught price is not published yet. The live class is the General Cohort."
                : "You sign in if you need to. Lessons open when Bachs confirms the payment."}
            </p>
          </article>
          <article className={`${card} border-2 border-[#008364]`}>
            <Label>Live cohort · up to 30</Label>
            <h3 className="mt-2 text-xl font-semibold text-[#003b39]">General Cohort</h3>
            <p className="mt-2 text-sm font-semibold text-[#007755]">Early bird · starts {PROGRAMME.startLabel}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#294a59]">
              Live classes with the {cohortName} cohort. Tap a price to pay. Lessons open when Bachs confirms it.
            </p>
            {cohortNgn !== null ? (
              <div className="mt-4 space-y-2">
                <PayFee
                  signedIn={signedIn}
                  className={payBtn}
                  kicker="Pay in naira"
                  amount={`₦${cohortNgn.toLocaleString("en-NG")}`}
                  fields={{ learningType: "cohort", cohort: cohortName, currency: "NGN" }}
                />
                <PayFee
                  signedIn={signedIn}
                  className={payBtnGhost}
                  kicker="Pay in dollars"
                  amount="US$200"
                  fields={{ learningType: "cohort", cohort: cohortName, currency: "USD" }}
                />
              </div>
            ) : (
              <button type="button" onClick={() => setPlanId("general")} className={`${btn} mt-4 w-full`}>
                Enrol in General
              </button>
            )}
            <a
              href={programmeWhatsApp("Hello Chibueze, I would like to join the General Cohort and pay in two instalments.")}
              className="mt-3 block text-sm font-semibold text-[#154dbc]"
            >
              Pay the 50% instalment on WhatsApp
            </a>
          </article>
        </div>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {PLANS.filter((item) => item.id !== "general").map((item) => (
            <article key={item.id} className={`${card} ${item.id === "vip" ? "bg-[#f0fff6]" : ""}`}>
              <Label>{item.kicker}</Label>
              <h3 className="mt-2 text-xl font-semibold text-[#003b39]">{item.title}</h3>
              <p className="text-sm font-semibold text-[#007755]">{item.note}</p>
              {item.regular ? <p className="text-sm text-[#294a59] line-through">{item.regular}</p> : null}
              <p className="mt-3 text-sm leading-relaxed text-[#294a59]">{item.body}</p>
              <p className="mt-3 text-sm text-[#003b39]">{item.deposit}</p>
              <div className="mt-4">
                <PayFee
                  signedIn={signedIn}
                  className={payBtn}
                  kicker="Pay this fee"
                  amount={item.price}
                  fields={{
                    learningType: item.id === "vip" ? "one_on_one" : "cohort",
                    currency: "USD",
                    ...(item.id === "executive" ? { cohort: "Executive" } : {}),
                  }}
                />
              </div>
              <a href={programmeWhatsApp(item.instalment)} className="mt-3 block text-sm font-semibold text-[#154dbc]">
                Or arrange instalments on WhatsApp
              </a>
            </article>
          ))}
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#294a59]">
          The coloured price is the pay button. Full tuition is required. A 50% instalment is a separate WhatsApp message and does not open the lessons until the rest is paid.
        </p>
      </section>

      <section id="instructor" className="grid items-center gap-6 rounded-[28px] border border-[#b4decc] bg-[#f7fffb] p-5 shadow-[0_8px_24px_rgba(3,69,53,0.06)] sm:grid-cols-[180px_1fr] sm:p-7">
        <img src={PROGRAMME.instructor.photo} alt={PROGRAMME.instructor.name} className="h-44 w-44 rounded-full border-4 border-white object-cover shadow-md" />
        <div>
          <Label>Live classes with Chibueze</Label>
          <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39]`}>Build alongside me.</h2>
          <p className="mt-1 font-semibold text-[#003b39]">{PROGRAMME.instructor.name}</p>
          <p className="text-sm text-[#007755]">{PROGRAMME.instructor.role}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#294a59]">
            We meet live on Google Meet two to three times a week for two hours. Between classes, you work on weekly projects with your study group.
          </p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-[#154dbc]">
            <a href={PROGRAMME.instructor.linkedin} className="underline underline-offset-4" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={PROGRAMME.instructor.tiktok} className="underline underline-offset-4" target="_blank" rel="noopener noreferrer">TikTok</a>
            <a href={PROGRAMME.instructor.teachClip} className="underline underline-offset-4" target="_blank" rel="noopener noreferrer">See how I teach</a>
          </div>
        </div>
      </section>

      <section id="faq">
        <Label>FAQs</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39] sm:text-5xl`}>Questions before you pay</h2>
        <div className="mt-6 space-y-2">
          {FAQS.map(([question, answer]) => (
            <details key={question} className="rounded-2xl border border-[#b4decc] bg-white/90 px-4 py-3">
              <summary className="cursor-pointer font-semibold text-[#003b39]">{question}</summary>
              <p className="pb-2 pt-2 text-sm leading-relaxed text-[#294a59]">{answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-3 text-sm">
          <a className="font-semibold text-[#154dbc]" href={programmeWhatsApp("Hello Chibueze, I would like to discuss a refund.")}>
            Discuss a refund on WhatsApp
          </a>
        </p>
      </section>

      <section className={`${card} grid gap-6 sm:grid-cols-2`}>
        <div>
          <Label>Time you could get back</Label>
          <h2 className={`${displayClass} mt-2 text-3xl font-extrabold tracking-tight text-[#003b39]`}>What could you save?</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#294a59]">
            Estimate the time over 11 weeks if a workflow handles half of a repetitive weekly task.
          </p>
        </div>
        <label className="text-sm text-[#294a59]">
          Weekly time spent: <span className="font-semibold text-[#003b39]">{hours} hours</span>
          <input
            className="mt-3 w-full accent-primary"
            type="range"
            min={1}
            max={40}
            value={hours}
            onChange={(event) => setHours(Number(event.target.value))}
          />
          <p className={`${displayClass} mt-3 text-4xl font-extrabold text-[#007755]`}>{saved} hours</p>
          <p>estimated time saved</p>
        </label>
      </section>

      <section className="rounded-[28px] bg-[linear-gradient(105deg,#023d34,#006146)] px-5 py-8 text-white sm:px-8">
        <p className="text-sm font-semibold">General Cohort · {PROGRAMME.startLabel}</p>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight text-[#003b39] sm:text-5xl`}>What could you build in 11 weeks?</h2>
        <p className="mt-3 max-w-xl text-sm text-white/90">Leave with a live website, an AI media campaign, and a working agent you can show to clients.</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a href="#plans" className="inline-flex items-center justify-center rounded-xl bg-[#32e0a0] px-5 py-3 text-sm font-semibold text-[#001f19]">Choose your cohort</a>
          <a href={programmeWhatsApp("Hello Chibueze, I have a question about the programme.")} className="inline-flex items-center justify-center rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white">
            Ask Chibueze on WhatsApp
          </a>
        </div>
        <p className="mt-4 text-xs text-white/80">
          {PROGRAMME.whatsappDisplay} · {PROGRAMME.email}
        </p>
        <p className="mt-2 text-xs text-white/80">
          Other UltimaSpark classes stay on <Link href="/courses" className="underline">the course list</Link>.
        </p>
      </section>

      {plan ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="presentation" onClick={() => setPlanId(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="enrol-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#f7fffb] p-5 text-[#003b39]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <Label>UltimaSpark AI Academy</Label>
                <h2 id="enrol-title" className="mt-1 text-2xl font-bold">{plan.title}</h2>
              </div>
              <button type="button" onClick={() => setPlanId(null)} className="text-sm font-semibold text-[#294a59]" aria-label="Close">
                Close
              </button>
            </div>
            <p className="mt-3 text-sm text-[#294a59]">Pay in full through Bachs. Choose the link that matches where you are paying from.</p>
            <div className="mt-4 grid gap-2">
              {plan.payments.map((payment) => (
                <a key={payment.href} href={payment.href} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-[#b4decc] bg-white px-3 py-3">
                  <span className="block text-xs text-[#294a59]">{payment.label}</span>
                  <strong className="text-lg text-[#007755]">{payment.amount}</strong>
                  <span className="mt-1 block text-sm font-semibold text-[#124cc0]">Pay in {payment.currency}</span>
                </a>
              ))}
            </div>
            <p className="mt-4 text-sm text-[#294a59]">
              <span className="font-semibold text-[#003b39]">Prefer instalments?</span> {plan.deposit} Arrange the first payment on WhatsApp before you pay.
            </p>
            <a href={programmeWhatsApp(plan.instalment)} target="_blank" rel="noopener noreferrer" className={`${btnGhost} mt-3 w-full`}>
              Arrange instalments on WhatsApp
            </a>
            <a href={`tel:+${PROGRAMME.whatsapp}`} className="mt-2 inline-flex w-full items-center justify-center px-4 py-2 text-sm font-semibold text-[#154dbc]">
              Call {PROGRAMME.whatsappDisplay}
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
