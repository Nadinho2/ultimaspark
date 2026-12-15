import Link from "next/link";
import { PlaceholderNote } from "@/components/PlaceholderNote";
import { getPublishedCourses } from "@/lib/catalogue";
import { getCoaches, type Coach } from "@/lib/coaches";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Coaches",
  description:
    "Meet the coaches at UltimaSpark Academy and see the courses each one teaches.",
  path: "/coaches",
});

function Photo({ coach }: { coach: Coach }) {
  if (coach.photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={coach.photoUrl}
        alt={`${coach.name}${coach.role ? `, ${coach.role}` : ""}`}
        className="h-28 w-28 rounded-2xl object-cover"
      />
    );
  }
  return (
    <div
      className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-[#0f766e] bg-[#f0fdfa] p-2 text-center text-xs font-semibold text-[#134e4a] dark:border-[#5eead4] dark:bg-[#042f2e] dark:text-[#ccfbf1]"
      role="img"
      aria-label={`Photo placeholder for ${coach.name}`}
    >
      Photo placeholder
    </div>
  );
}

export default async function CoachesPage() {
  const [coaches, courses] = await Promise.all([getCoaches(), getPublishedCourses()]);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-spark-ink">UltimaSpark Academy</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">Coaches</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-secondary">
          Each course names its coach. Photos and bios show up here once they are saved.
        </p>
      </div>

      {coaches.length === 0 ? (
        <PlaceholderNote>No coaches are saved yet. Add them in the admin dashboard, then attach one to each course.</PlaceholderNote>
      ) : (
        <ul className="grid gap-4">
          {coaches.map((coach) => {
            const teaching = courses.filter((course) => course.coach?.id === coach.id);
            return (
              <li id={coach.id} key={coach.id} className="scroll-mt-28 rounded-lg border border-[#e2e0db] bg-white p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Photo coach={coach} />
                  <div className="min-w-0 space-y-2">
                    <h2 className="text-xl font-bold text-text-primary">{coach.name}</h2>
                    {coach.role ? <p className="text-sm font-semibold text-spark-ink">{coach.role}</p> : null}
                    {coach.bio ? (
                      <p className="text-sm leading-relaxed text-text-secondary">{coach.bio}</p>
                    ) : (
                      <PlaceholderNote>Bio for {coach.name} is not written yet.</PlaceholderNote>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-text-primary">Courses</p>
                      {teaching.length > 0 ? (
                        <ul className="mt-1 space-y-1">
                          {teaching.map((course) => (
                            <li key={course.slug}>
                              <Link
                                href={`/courses/${course.slug}`}
                                className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
                              >
                                {course.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-sm text-text-secondary">No published course is linked to this coach yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
