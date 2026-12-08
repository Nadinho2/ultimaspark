import Image from "next/image";
import { EBOOK } from "@/lib/site";
import { publicFileExists } from "@/lib/public-files";
import { PlaceholderNote } from "@/components/PlaceholderNote";

export function EbookSection() {
  const coverReady = publicFileExists(EBOOK.coverFile);

  return (
    <section id="ebook" className="scroll-mt-24">
      <p className="text-sm font-semibold text-spark-ink">Ebook</p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
        {EBOOK.title}
      </h2>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        {coverReady ? (
          <Image
            src={`/${EBOOK.coverFile}`}
            alt={`Cover of ${EBOOK.title}`}
            width={180}
            height={240}
            className="h-52 w-40 rounded-lg object-cover shadow-sm"
          />
        ) : (
          <div
            className="flex h-52 w-40 shrink-0 flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#0f766e] bg-[#f0fdfa] p-3 text-center text-xs font-semibold leading-snug text-[#134e4a] dark:border-[#5eead4] dark:bg-[#042f2e] dark:text-[#ccfbf1]"
            role="img"
            aria-label="Placeholder for the ebook cover"
          >
            Cover placeholder
            <span className="mt-1 font-normal">Add public/{EBOOK.coverFile}</span>
          </div>
        )}
        <div className="min-w-0 space-y-3">
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
            A beginner edition for people who want the ideas in writing: vibe coding, and how it connects to fintech. This page does not invent a price, page count, or table of contents.
          </p>
          {EBOOK.buyUrl ? (
            <a
              href={EBOOK.buyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary/90"
            >
              Buy the ebook
            </a>
          ) : (
            <PlaceholderNote>
              Buy link is not set. Paste the Selar or store URL into NEXT_PUBLIC_EBOOK_BUY_URL, or into EBOOK_BUY_URL_IN_CODE in src/lib/site.ts. The button will appear when that link exists.
            </PlaceholderNote>
          )}
        </div>
      </div>
    </section>
  );
}
