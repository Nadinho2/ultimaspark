import Link from "next/link";
import type { CatalogueCourse } from "@/lib/catalogue";

const COVERS: Record<string, string> = {
  AI: "from-[#007755] to-[#034535]",
  Automation: "from-[#0f766e] to-[#134e4a]",
  Coding: "from-[#059669] to-[#065f46]",
};

export function lessonCount(course: CatalogueCourse) {
  return course.weeks.reduce((sum, week) => sum + week.topics.length, 0);
}

function coverClass(category: string) {
  return COVERS[category] ?? "from-[#007755] to-[#034535]";
}

function motifFor(course: CatalogueCourse) {
  if (course.slug === "ai-mastery" || course.category === "AI") return "mastery";
  if (course.category === "Automation") return "automation";
  return "coding";
}

function CoverArt({ motif }: { motif: "mastery" | "automation" | "coding" }) {
  return (
    <svg viewBox="0 0 320 144" className="absolute inset-0 h-full w-full" aria-hidden>
      <circle cx="262" cy="28" r="52" fill="white" fillOpacity="0.08" />
      <circle cx="292" cy="118" r="36" fill="white" fillOpacity="0.06" />
      {motif === "mastery" ? (
        <>
          <rect x="156" y="22" width="118" height="72" rx="8" fill="white" fillOpacity="0.12" stroke="white" strokeOpacity="0.7" />
          <path d="M156 36h118" stroke="white" strokeOpacity="0.45" />
          <circle cx="168" cy="29" r="2.2" fill="white" />
          <circle cx="176" cy="29" r="2.2" fill="white" fillOpacity="0.7" />
          <rect x="168" y="48" width="52" height="6" rx="2" fill="white" fillOpacity="0.85" />
          <rect x="168" y="60" width="86" height="4" rx="2" fill="white" fillOpacity="0.45" />
          <rect x="168" y="70" width="64" height="4" rx="2" fill="white" fillOpacity="0.3" />
          <rect x="168" y="108" width="5" height="14" rx="1.5" fill="white" fillOpacity="0.8" />
          <rect x="177" y="100" width="5" height="22" rx="1.5" fill="white" />
          <rect x="186" y="112" width="5" height="10" rx="1.5" fill="white" fillOpacity="0.65" />
          <rect x="195" y="104" width="5" height="18" rx="1.5" fill="white" fillOpacity="0.9" />
          <circle cx="236" cy="112" r="7" fill="none" stroke="white" strokeWidth="1.6" />
          <circle cx="262" cy="98" r="7" fill="none" stroke="white" strokeWidth="1.6" />
          <circle cx="274" cy="122" r="6" fill="none" stroke="white" strokeWidth="1.6" strokeOpacity="0.75" />
          <path d="M243 110l13-8M242 116l26 4" stroke="white" strokeWidth="1.6" strokeOpacity="0.8" />
        </>
      ) : null}
      {motif === "automation" ? (
        <>
          <rect x="150" y="36" width="36" height="28" rx="6" fill="white" fillOpacity="0.14" stroke="white" strokeOpacity="0.75" />
          <rect x="214" y="24" width="36" height="28" rx="6" fill="white" fillOpacity="0.14" stroke="white" strokeOpacity="0.75" />
          <rect x="214" y="84" width="36" height="28" rx="6" fill="white" fillOpacity="0.14" stroke="white" strokeOpacity="0.75" />
          <path d="M186 50h28M232 52v32" stroke="white" strokeWidth="1.6" strokeOpacity="0.8" />
          <path d="M204 50l6-4v8zM232 84l-4-6h8z" fill="white" fillOpacity="0.9" />
        </>
      ) : null}
      {motif === "coding" ? (
        <>
          <rect x="158" y="24" width="120" height="88" rx="8" fill="white" fillOpacity="0.12" stroke="white" strokeOpacity="0.7" />
          <path d="M158 40h120" stroke="white" strokeOpacity="0.4" />
          <path d="M174 58l-10 8 10 8M190 78h28M174 92h46" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.9" />
        </>
      ) : null}
    </svg>
  );
}

export function CourseCard({ course }: { course: CatalogueCourse }) {
  const lessons = lessonCount(course);
  const badge = course.level || course.category;
  const priceIsSet = course.startingPriceLabel !== "Ask for price";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-[#e2e0db] bg-white">
      <div className={`relative h-40 overflow-hidden bg-gradient-to-br ${coverClass(course.category)}`}>
        {course.coverImageUrl ? (
          // Coach-supplied cover URLs are not limited to one image host.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={course.coverImageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <CoverArt motif={motifFor(course)} />
        )}
        {!course.coverImageUrl ? (
          <p className="absolute bottom-3 left-3 text-sm font-semibold text-white">{course.category || "Course"}</p>
        ) : null}
        {badge ? (
          <span className="absolute left-3 top-3 rounded bg-white px-2 py-1 text-[11px] font-semibold text-[#007755]">
            {badge}
          </span>
        ) : null}
        {course.oneOnOneEnabled && !course.groupEnabled ? (
          <span className="absolute right-3 top-3 rounded bg-[#ed0014] px-2 py-1 text-[11px] font-semibold text-white">
            Private 1-1
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <p className={`text-sm font-semibold ${priceIsSet || course.slug === "ai-mastery" ? "text-[#007755]" : "text-[#555]"}`}>
          {course.slug === "ai-mastery" ? "₦200,000 · US$200 · US$300 · US$700" : course.startingPriceLabel}
        </p>
        <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-snug text-[#1c1c1b]">
          <Link href={`/courses/${course.slug}`} className="hover:text-[#007755]">
            {course.title}
          </Link>
        </h3>
        <ul className="mt-3 space-y-1 text-sm text-[#555]">
          <li>{course.duration || `${course.weekCount} weeks`}</li>
          <li>{lessons > 0 ? `${lessons} ${lessons === 1 ? "lesson" : "lessons"}` : "Lessons on the course page"}</li>
          <li>{course.coach?.name || "Coach to be confirmed"}</li>
        </ul>
        {course.slug === "ai-mastery" ? (
          <div className="mt-auto space-y-2">
            <Link
              href={`/courses/${course.slug}`}
              className="inline-flex w-full items-center justify-center rounded-lg bg-[#007755] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#034535]"
            >
              Pay on the website
            </Link>
            <Link
              href="/programme"
              className="inline-flex w-full items-center justify-center rounded-lg border border-[#007755] bg-white px-4 py-2.5 text-sm font-semibold text-[#007755] transition hover:bg-[#f3fbf7]"
            >
              See the programme
            </Link>
          </div>
        ) : (
          <Link
            href={`/courses/${course.slug}`}
            className="mt-auto inline-flex w-full items-center justify-center rounded-lg bg-[#007755] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#034535]"
          >
            View course
          </Link>
        )}
      </div>
    </article>
  );
}
