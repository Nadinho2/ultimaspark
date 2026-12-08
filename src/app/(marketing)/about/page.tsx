import Link from "next/link";
import { getCoaches } from "@/lib/coaches";
import { ACADEMY_WHATSAPP_MESSAGE, pageMetadata } from "@/lib/site";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { PlaceholderNote } from "@/components/PlaceholderNote";

export const metadata = pageMetadata({
  title: "About",
  description:
    "UltimaSpark Academy teaches practical tech and AI skills with live coaches, for learners in Nigeria.",
  path: "/about",
});

export default async function AboutPage() {
  const coaches = await getCoaches();

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold text-spark-ink">About</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          An academy, not one class
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-secondary">
          UltimaSpark Academy runs live courses for learners in Nigeria. Each course has its own coach, price, and outline. You join by chatting on WhatsApp.
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Link href="/courses" className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white">
            Browse courses
          </Link>
          <WhatsAppButton message={ACADEMY_WHATSAPP_MESSAGE} className="w-full sm:w-auto">
            Chat with us on WhatsApp
          </WhatsAppButton>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-bold text-text-primary">Coaches</h2>
        <ul className="mt-4 space-y-4">
          {coaches.map((coach) => (
            <li key={coach.id} className="rounded-2xl border border-border bg-surface p-4">
              <h3 className="font-bold text-text-primary">{coach.name}</h3>
              {coach.role ? <p className="text-sm font-semibold text-spark-ink">{coach.role}</p> : null}
              {coach.bio ? (
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{coach.bio}</p>
              ) : (
                <div className="mt-2">
                  <PlaceholderNote>Bio for {coach.name} is not written yet.</PlaceholderNote>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
