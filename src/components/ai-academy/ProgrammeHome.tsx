"use client";

import { useState } from "react";
import Link from "next/link";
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
  return <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-spark-ink">{children}</p>;
}

export function ProgrammeHome({ displayClass }: { displayClass: string }) {
  const [planId, setPlanId] = useState<(typeof PLANS)[number]["id"] | null>(null);
  const [hours, setHours] = useState(6);
  const plan = PLANS.find((item) => item.id === planId) ?? null;
  const saved = Math.round(hours * 5.5);

  return (
    <div className="-mt-2 space-y-16 sm:space-y-20">
      <section className="relative overflow-hidden rounded-3xl border border-border bg-surface px-5 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(0,201,177,0.18),transparent_55%)]" aria-hidden />
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 border border-primary/30 bg-bg px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            <span className="h-1.5 w-1.5 bg-primary" aria-hidden />
            Now enrolling
          </p>
          <p className="mt-4 text-sm font-semibold text-spark-ink">{PROGRAMME.name}</p>
          <h1 className={`${displayClass} mt-3 text-5xl font-extrabold leading-[0.95] tracking-tight text-text-primary sm:text-7xl`}>
            Build smart systems
            <span className="mt-1 block underline decoration-spark decoration-4 underline-offset-4">that work while you sleep.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
            In 11 weeks of live classes with Chibueze, you’ll launch a website, produce an AI advert with original music, and build agents that handle real customer enquiries.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="#plans" className="inline-flex w-full items-center justify-center bg-primary px-5 py-3 text-sm font-semibold text-white sm:w-auto">
              View fees
            </a>
            <a href="#curriculum" className="inline-flex w-full items-center justify-center border border-border bg-bg px-5 py-3 text-sm font-semibold text-text-primary sm:w-auto">
              See the 11 weeks
            </a>
          </div>
          <p className="mt-4 text-sm font-semibold text-text-primary">General Cohort · {PROGRAMME.startLabel}</p>
          <ul className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {TOOLS.map((tool) => (
              <li key={tool} className="border border-border bg-bg px-2.5 py-1 text-xs font-semibold text-text-secondary">
                {tool}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid gap-3 border-y border-border py-6 sm:grid-cols-3">
        {[
          ["11 weeks", "of live classes"],
          [`${PROGRAMME.learnersLabel}`, "learners trained by the academy"],
          ["6 months", "of recording access"],
        ].map(([strong, rest]) => (
          <p key={strong} className="text-center text-sm text-text-secondary">
            <span className={`${displayClass} block text-3xl font-extrabold text-text-primary`}>{strong}</span>
            {rest}
          </p>
        ))}
      </section>

      <section id="students">
        <Label>Student work</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl`}>See what past students built</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {DEFENCES.map((item) => (
            <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer" className="border border-border bg-surface p-4 transition hover:border-primary">
              <h3 className="font-semibold text-text-primary">Project defence</h3>
              <p className="mt-6 text-sm font-semibold text-primary">{item.label} →</p>
            </a>
          ))}
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div>
          <Label>Live classes with Chibueze</Label>
          <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl`}>What happens after you log off?</h2>
          <p className="mt-4 text-base leading-relaxed text-text-secondary">
            Your website takes an enquiry overnight. A workflow sends a confirmation, and your assistant has a report ready by morning. Chibueze teaches this live so you can build these systems for your own business or for clients.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="border border-border bg-bg p-4">
            <h3 className="font-semibold text-text-primary">By hand</h3>
            <ul className="mt-3 space-y-2 text-sm text-text-secondary">
              {BY_HAND.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
          <article className="border-2 border-primary bg-surface p-4">
            <h3 className="font-semibold text-text-primary">With the systems</h3>
            <ul className="mt-3 space-y-2 text-sm text-text-secondary">
              {WITH_SYSTEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section>
        <Label>Who it is for</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl`}>Bring the work you already do</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {AUDIENCE.map((item) => (
            <article key={item.title} className="border border-border bg-surface p-4">
              <h3 className="text-lg font-semibold text-text-primary">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <Label>How the weeks run</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl`}>Show up, build, review</h2>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2">
          {CLASS_RHYTHM.map(([title, body], index) => (
            <li key={title} className="border border-border bg-surface p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-spark-ink">Step {index + 1}</p>
              <h3 className="mt-1 font-semibold text-text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="curriculum">
        <Label>11-week curriculum</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl`}>What you’ll learn</h2>
        <div className="mt-6 divide-y divide-border border border-border bg-surface">
          {MODULES.map(([title, body], index) => (
            <details key={title} open={index === 0} className="px-4 py-3">
              <summary className="cursor-pointer font-semibold text-text-primary">
                <span className="mr-3 text-xs text-spark-ink">{String(index + 1).padStart(2, "0")}</span>
                {title}
              </summary>
              <p className="pb-2 pl-8 pt-2 text-sm leading-relaxed text-text-secondary">{body}</p>
            </details>
          ))}
        </div>
      </section>

      <section>
        <Label>Your portfolio</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl`}>Finish with three capstone projects</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {CAPSTONES.map(([num, title, body]) => (
            <article key={num} className="border border-border bg-surface p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-spark-ink">{num}</p>
              <h3 className="mt-2 text-lg font-semibold text-text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{body}</p>
            </article>
          ))}
        </div>
        <ul className="mt-4 space-y-1 text-sm font-semibold text-text-primary">
          {PERKS.map((perk) => (
            <li key={perk}>{perk}</li>
          ))}
        </ul>
      </section>

      <section id="projects">
        <Label>Portfolio</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl`}>Some of our projects</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {PROJECTS.map((project) => (
            <a key={project.name} href={project.href} target="_blank" rel="noopener noreferrer" className="border border-border bg-surface">
              <img src={project.image} alt={`${project.host} homepage`} className="h-40 w-full object-cover" />
              <div className="p-4">
                <h3 className="font-semibold text-text-primary">{project.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{project.body}</p>
                <p className="mt-3 text-sm font-semibold text-primary">Visit {project.host}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section id="plans">
        <Label>Payment is open now</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl`}>Fees and instalments</h2>
        <div className="mt-6 grid gap-3 lg:grid-cols-3">
          {PLANS.map((item) => (
            <article key={item.id} className={`border bg-surface p-4 ${item.id === "general" ? "border-2 border-primary" : "border-border"}`}>
              <Label>{item.kicker}</Label>
              <h3 className="mt-2 text-xl font-semibold text-text-primary">{item.title}</h3>
              <p className={`${displayClass} mt-3 text-4xl font-extrabold text-text-primary`}>{item.price}</p>
              <p className="text-sm font-semibold text-spark-ink">{item.note}</p>
              {item.regular ? <p className="text-sm text-text-secondary line-through">{item.regular}</p> : null}
              <p className="mt-3 text-sm leading-relaxed text-text-secondary">{item.body}</p>
              <p className="mt-3 text-sm text-text-primary">{item.deposit}</p>
              <button type="button" onClick={() => setPlanId(item.id)} className="mt-4 w-full bg-primary px-4 py-3 text-sm font-semibold text-white">
                Enrol in {item.title.replace(" Cohort", "")}
              </button>
            </article>
          ))}
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-text-secondary">
          In Nigeria, General Cohort fees are in naira. Outside Nigeria, pay in US dollars. Full tuition is required for every plan. Pay in full through Bachs, or arrange instalments on WhatsApp before paying.
        </p>
      </section>

      <section id="instructor" className="grid gap-6 border border-border bg-surface p-4 sm:grid-cols-[160px_1fr] sm:p-6">
        <img src={PROGRAMME.instructor.photo} alt={PROGRAMME.instructor.name} className="h-40 w-40 object-cover" />
        <div>
          <Label>Live classes with Chibueze</Label>
          <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight`}>Build alongside me.</h2>
          <p className="mt-1 font-semibold text-text-primary">{PROGRAMME.instructor.name}</p>
          <p className="text-sm text-spark-ink">{PROGRAMME.instructor.role}</p>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            We meet live on Google Meet two to three times a week for two hours. Between classes, you work on weekly projects with your study group.
          </p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
            <a href={PROGRAMME.instructor.linkedin} className="text-primary" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={PROGRAMME.instructor.tiktok} className="text-primary" target="_blank" rel="noopener noreferrer">TikTok</a>
            <a href={PROGRAMME.instructor.teachClip} className="text-primary" target="_blank" rel="noopener noreferrer">See how I teach</a>
          </div>
        </div>
      </section>

      <section id="faq">
        <Label>FAQs</Label>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl`}>Questions before you pay</h2>
        <div className="mt-6 divide-y divide-border border border-border bg-surface">
          {FAQS.map(([question, answer]) => (
            <details key={question} className="px-4 py-3">
              <summary className="cursor-pointer font-semibold text-text-primary">{question}</summary>
              <p className="pb-2 pt-2 text-sm leading-relaxed text-text-secondary">{answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-3 text-sm">
          <a className="font-semibold text-primary" href={programmeWhatsApp("Hello Chibueze, I would like to discuss a refund.")}>
            Discuss a refund on WhatsApp
          </a>
        </p>
      </section>

      <section className="grid gap-6 border border-border bg-surface p-4 sm:grid-cols-2 sm:p-6">
        <div>
          <Label>Time you could get back</Label>
          <h2 className={`${displayClass} mt-2 text-3xl font-extrabold tracking-tight`}>What could you save?</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Estimate the time over 11 weeks if a workflow handles half of a repetitive weekly task.
          </p>
        </div>
        <label className="text-sm text-text-secondary">
          Weekly time spent: <span className="font-semibold text-text-primary">{hours} hours</span>
          <input
            className="mt-3 w-full accent-primary"
            type="range"
            min={1}
            max={40}
            value={hours}
            onChange={(event) => setHours(Number(event.target.value))}
          />
          <p className={`${displayClass} mt-3 text-4xl font-extrabold text-text-primary`}>{saved} hours</p>
          <p>estimated time saved</p>
        </label>
      </section>

      <section className="bg-primary px-5 py-8 text-white sm:px-8">
        <p className="text-sm font-semibold">General Cohort · {PROGRAMME.startLabel}</p>
        <h2 className={`${displayClass} mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl`}>What could you build in 11 weeks?</h2>
        <p className="mt-3 max-w-xl text-sm text-white/90">Leave with a live website, an AI media campaign, and a working agent you can show to clients.</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a href="#plans" className="inline-flex items-center justify-center bg-white px-5 py-3 text-sm font-semibold text-primary">Choose your cohort</a>
          <a href={programmeWhatsApp("Hello Chibueze, I have a question about the programme.")} className="inline-flex items-center justify-center border border-white/40 px-5 py-3 text-sm font-semibold text-white">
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
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto bg-surface p-5 text-text-primary"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <Label>UltimaSpark AI Academy</Label>
                <h2 id="enrol-title" className="mt-1 text-2xl font-bold">{plan.title}</h2>
              </div>
              <button type="button" onClick={() => setPlanId(null)} className="text-sm font-semibold text-text-secondary" aria-label="Close">
                Close
              </button>
            </div>
            <p className="mt-3 text-sm text-text-secondary">Pay in full through Bachs. Choose the link that matches where you are paying from.</p>
            <div className="mt-4 grid gap-2">
              {plan.payments.map((payment) => (
                <a key={payment.href} href={payment.href} target="_blank" rel="noopener noreferrer" className="border border-border px-3 py-3">
                  <span className="block text-xs text-text-secondary">{payment.label}</span>
                  <strong className="text-lg">{payment.amount}</strong>
                  <span className="mt-1 block text-sm font-semibold text-primary">Pay in {payment.currency}</span>
                </a>
              ))}
            </div>
            <p className="mt-4 text-sm text-text-secondary">
              <span className="font-semibold text-text-primary">Prefer instalments?</span> {plan.deposit} Arrange the first payment on WhatsApp before you pay.
            </p>
            <a href={programmeWhatsApp(plan.instalment)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex w-full items-center justify-center border border-border px-4 py-3 text-sm font-semibold">
              Arrange instalments on WhatsApp
            </a>
            <a href={`tel:+${PROGRAMME.whatsapp}`} className="mt-2 inline-flex w-full items-center justify-center px-4 py-2 text-sm font-semibold text-primary">
              Call {PROGRAMME.whatsappDisplay}
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
