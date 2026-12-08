import Image from "next/image";
import { publicFileExists } from "@/lib/public-files";
import type { CourseCoach } from "@/lib/site";
import { PlaceholderNote } from "@/components/PlaceholderNote";

export function CoachSection({
  coach,
  heading = "Meet your coach",
  id = "coach",
}: {
  coach: CourseCoach;
  heading?: string;
  id?: string;
}) {
  const photoReady = publicFileExists(coach.photoFile);

  return (
    <section id={id} className="scroll-mt-24">
      <p className="text-sm font-semibold text-spark-ink">{coach.role}</p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
        {heading}
      </h2>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        {photoReady ? (
          <Image
            src={`/${coach.photoFile}`}
            alt={`${coach.name}, ${coach.role} at UltimaSpark Academy`}
            width={160}
            height={160}
            className="h-40 w-40 rounded-2xl object-cover"
          />
        ) : (
          <div
            className="flex h-40 w-40 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#0f766e] bg-[#f0fdfa] p-3 text-center text-xs font-semibold leading-snug text-[#134e4a] dark:border-[#5eead4] dark:bg-[#042f2e] dark:text-[#ccfbf1]"
            role="img"
            aria-label={`Placeholder for a photo of ${coach.name}`}
          >
            Photo placeholder
            <span className="mt-1 font-normal">Add public/{coach.photoFile}</span>
          </div>
        )}
        <div className="min-w-0 space-y-3">
          <p className="text-lg font-semibold text-text-primary">{coach.name}</p>
          <p className="text-sm leading-relaxed text-text-secondary sm:text-base">{coach.facts}</p>
          <PlaceholderNote>{coach.bioNote}</PlaceholderNote>
        </div>
      </div>
    </section>
  );
}
