import { PlaceholderNote } from "@/components/PlaceholderNote";
import type { OutlineWeek } from "@/lib/course-outline";

export function CourseOutline({
  weeks,
  note,
  title = "Week by week",
}: {
  weeks: OutlineWeek[];
  note?: string;
  title?: string;
}) {
  return (
    <section id="outline" className="scroll-mt-24">
      <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
        {title}
      </h2>
      {note ? (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          {note}
        </p>
      ) : null}
      <ol className="mt-4 space-y-3">
        {weeks.map((week) => {
          if (week.status === "empty") {
            return (
              <li key={week.index}>
                <h3 className="text-sm font-semibold text-text-primary">Week {week.index}</h3>
                <div className="mt-2">
                  <PlaceholderNote>
                    Week {week.index} has no lessons in the course record. Add a plain-English title and the real lessons in the course admin. This page will not invent them.
                  </PlaceholderNote>
                </div>
              </li>
            );
          }

          return (
            <li key={week.index} className="rounded-xl border border-border bg-surface px-4 py-3">
              <h3 className="text-sm font-semibold text-text-primary">
                Week {week.index}
                {week.status === "ready" ? `: ${week.title}` : ""}
              </h3>
              {week.status === "placeholder-title" ? (
                <div className="mt-2">
                  <PlaceholderNote>
                    This week is still titled “{week.title}”. Rename it in plain English. The lessons below are already saved. Nothing new was added.
                  </PlaceholderNote>
                </div>
              ) : null}
              {week.summary && week.summary.toLowerCase() !== week.title.toLowerCase() ? (
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{week.summary}</p>
              ) : null}
              <ul className="mt-2 space-y-2">
                {week.topics.map((topic) => (
                  <li key={topic.id}>
                    <p className="text-sm font-medium text-text-primary">{topic.title}</p>
                    {topic.subtopics.length > 0 ? (
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-text-secondary">
                        {topic.subtopics.map((subtopic, subIndex) => (
                          <li key={`${topic.id}-${subIndex}`}>{subtopic}</li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
