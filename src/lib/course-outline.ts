import type { Course, CourseWeek } from "@/lib/courses";

export type OutlineWeek = {
  index: number;
  title: string;
  summary: string;
  topics: { id: string; title: string; subtopics: string[] }[];
  /**
   * empty: no real lessons are saved for this week.
   * placeholder-title: lessons exist, but the week is still named "Week 3" or similar.
   */
  status: "ready" | "placeholder-title" | "empty";
};

const PLACEHOLDER_TITLE = /^week\s*\d+$/i;
const PLACEHOLDER_TOPIC = /^(week|topic)\s*\d+$/i;

function realTopics(week: CourseWeek | undefined) {
  return (week?.topics ?? [])
    .map((topic) => ({
      id: topic.id,
      title: (topic.title ?? "").trim(),
      subtopics: (topic.subtopics ?? []).map((item) => item.trim()).filter(Boolean),
    }))
    .filter((topic) => topic.title.length > 0 && !PLACEHOLDER_TOPIC.test(topic.title));
}

/** Public syllabus. Missing weeks stay empty instead of being filled with invented lessons. */
export function outlineWeeks(course: Course): OutlineWeek[] {
  const detailed = course.weeksDetail ?? [];
  const count = Math.max(course.weeks || 0, detailed.length);
  const weeks: OutlineWeek[] = [];

  for (let i = 0; i < count; i++) {
    const source = detailed[i];
    const title = source?.title?.trim() ?? "";
    const topics = realTopics(source);
    const summary = source?.summary?.trim() ?? "";
    let status: OutlineWeek["status"] = "ready";
    if (!source || topics.length === 0) status = "empty";
    else if (title.length === 0 || PLACEHOLDER_TITLE.test(title)) status = "placeholder-title";

    weeks.push({
      index: i + 1,
      title,
      summary,
      topics: status === "empty" ? [] : topics,
      status,
    });
  }

  return weeks;
}

export type PublicLead = {
  eyebrow: string;
  summary: string;
  outcomes: string[];
  syllabusNote: string;
};

/** Plain-English sales copy. Week lessons still come from the course record. */
export function publicLead(course: Pick<Course, "slug" | "title" | "description">): PublicLead {
  if (course.slug === "vibe-coding") {
    return {
      eyebrow: "Beginner class",
      summary:
        "Vibe coding means building websites and apps with AI, even if you have never written code. Nadinho teaches the class live, either with a group or one-on-one, and you finish with something you made yourself.",
      outcomes: [
        "Build a simple website you can open on your phone and send to someone on WhatsApp.",
        "Build a small app that does one job, such as taking a name or an order and showing a result.",
        "Read what the AI wrote, notice when it is wrong, and change it until it works.",
        "Leave with a project that is yours, not a copied template.",
      ],
      syllabusNote:
        "The week titles below are the current course record. Several still use technical words. Rewrite this outline in plain English for beginners. This page does not replace those titles with guessed lessons.",
    };
  }

  if (course.slug === "n8n") {
    return {
      eyebrow: "Automate business tasks",
      summary:
        "n8n joins your apps so a task can run without you copying and pasting. Chibz Chibueze coaches this class. It is not the beginner vibe coding class. If you have never coded and you want to build a website or an app, start with Vibe Coding.",
      outcomes: [
        "Send a form response into a spreadsheet without copying it by hand.",
        "Send a WhatsApp or email alert when something happens, such as a new enquiry.",
        "Put an AI step inside an n8n workflow, such as drafting a reply or sorting a message.",
      ],
      syllabusNote:
        "Weeks already saved in the course record are listed below. A week still named “Week 3”, or a week with no lessons, is marked for Nadinho to fill in. No lessons were invented to complete the outline.",
    };
  }

  if (course.slug === "ai-automation") {
    return {
      eyebrow: "More technical class",
      summary:
        course.description.trim() ||
        "This class is about AI automation. The outline uses technical words.",
      outcomes: [],
      syllabusNote:
        "The lessons below are the current course record. Beginners who want to build a website or app should start with Vibe Coding. Empty weeks are marked and not filled in.",
    };
  }

  return {
    eyebrow: "Course",
    summary: course.description,
    outcomes: [],
    syllabusNote:
      "Empty weeks are marked for the owner. This page does not invent lessons to fill them.",
  };
}
