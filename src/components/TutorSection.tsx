import Image from "next/image";
import Link from "next/link";
import { EBOOK, PRICES, TUTOR_PHOTO_FILE } from "@/lib/site";
import { publicFileExists } from "@/lib/public-files";
import { PlaceholderNote } from "@/components/PlaceholderNote";
import { SocialLinks } from "@/components/SocialLinks";

const FACTS = `Nadinho is a vibe coder and coding tutor in Imo State, Nigeria. He teaches beginners to build websites and apps with AI, in a group class (${PRICES.group.label}) or one-on-one (${PRICES.oneOnOne.label}). He wrote ${EBOOK.title}.`;

export function TutorSection({ variant = "compact" }: { variant?: "compact" | "full" }) {
  const photoReady = publicFileExists(TUTOR_PHOTO_FILE);
  const heading = variant === "full" ? "Meet Nadinho" : "Meet your tutor";
  const HeadingTag = variant === "full" ? "h1" : "h2";

  return (
    <section id={variant === "compact" ? "tutor" : undefined} className="scroll-mt-24">
      <p className="text-sm font-semibold text-spark-ink">Your tutor</p>
      <HeadingTag className="mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
        {heading}
      </HeadingTag>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        {photoReady ? (
          <Image
            src={`/${TUTOR_PHOTO_FILE}`}
            alt="Nadinho, vibe coding tutor at UltimaSpark Academy"
            width={160}
            height={160}
            className="h-40 w-40 rounded-2xl object-cover"
          />
        ) : (
          <div
            className="flex h-40 w-40 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#0f766e] bg-[#f0fdfa] p-3 text-center text-xs font-semibold leading-snug text-[#134e4a] dark:border-[#5eead4] dark:bg-[#042f2e] dark:text-[#ccfbf1]"
            role="img"
            aria-label="Placeholder for a photo of Nadinho"
          >
            Photo placeholder
            <span className="mt-1 font-normal">Add public/{TUTOR_PHOTO_FILE}</span>
          </div>
        )}
        <div className="min-w-0 space-y-3">
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">{FACTS}</p>
          <PlaceholderNote>
            Replace this with your own bio: how you learned, who you like teaching, and what a class with you feels like. Do not leave this note on the live site.
          </PlaceholderNote>
          <SocialLinks />
          {variant === "compact" ? (
            <Link href="/about" className="inline-block text-sm font-semibold text-primary hover:text-spark-ink">
              More about the tutor
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
